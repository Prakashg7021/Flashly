from apscheduler.schedulers.asyncio import AsyncIOScheduler
from sqlalchemy.ext.asyncio import async_sessionmaker

from app.config.settings import settings
from app.core.logger import logger
from app.db.session import engine
from app.services.news_fetcher_service import fetch_and_store_news


CATEGORIES = [
    "business",
    "entertainment",
    "general",
    "health",
    "science",
    "sports",
    "technology",
]

AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False)

scheduler = AsyncIOScheduler()


async def fetch_all_categories_job():
    logger.info("Scheduled news fetch started")

    for category in CATEGORIES:
        async with AsyncSessionLocal() as session:
            try:
                result = await fetch_and_store_news(
                    session=session,
                    category=category,
                    page_size=5,
                )
                logger.info(
                    "Scheduled fetch [%s]: saved=%s skipped=%s",
                    category,
                    result["saved"],
                    result["skipped"],
                )
            except Exception as exc:
                logger.warning("Scheduled fetch failed for category %s: %s", category, exc)

    logger.info("Scheduled news fetch completed")


def start_scheduler():
    scheduler.add_job(
        fetch_all_categories_job,
        trigger="interval",
        hours=settings.news_fetch_interval_hours,
        id="fetch_all_categories",
        replace_existing=True,
        next_run_time=None,  # don't run immediately on startup; first run after interval
    )
    scheduler.start()
    logger.info("News scheduler started (every %s hours)", settings.news_fetch_interval_hours)


def stop_scheduler():
    scheduler.shutdown(wait=False)
    logger.info("News scheduler stopped")