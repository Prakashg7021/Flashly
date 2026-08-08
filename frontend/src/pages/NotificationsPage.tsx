import { Card, EmptyState } from '../components/ui';

const alerts = [
  { title: 'Breaking update', detail: 'A new story from your saved topics is live.' },
  { title: 'Weekly digest ready', detail: 'Your personalized briefing has just been refreshed.' },
];

function NotificationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-sky-400">Notifications</p>
        <h1 className="mt-2 text-3xl font-semibold text-white">Stay up to date without feeling overwhelmed.</h1>
      </div>

      {alerts.length > 0 ? (
        <div className="space-y-4">
          {alerts.map((alert) => (
            <Card key={alert.title} className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-white">{alert.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-400">{alert.detail}</p>
              </div>
              <span className="rounded-full bg-sky-500/15 px-3 py-1 text-sm font-medium text-sky-300">New</span>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState title="You’re all caught up" description="New alerts will appear here whenever the newsroom updates a topic you follow." />
      )}
    </div>
  );
}

export default NotificationsPage;
