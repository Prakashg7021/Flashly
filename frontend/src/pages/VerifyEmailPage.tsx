import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Card } from '../components/ui';


function VerifyEmailPage() {

  const [searchParams] = useSearchParams();

  const [loading, setLoading] = useState(true);

  const [success, setSuccess] = useState('');

  const [error, setError] = useState('');



  useEffect(() => {


    const verifyEmail = async () => {


      const token = searchParams.get('token');



      if (!token) {

        setError(
          'Verification token missing.'
        );

        setLoading(false);

        return;

      }




      try {


        const response = await fetch(

          'http://127.0.0.1:8000/api/auth/verify-email',

          {

            method:'POST',

            headers:{
              'Content-Type':'application/json',
            },


            body:JSON.stringify({

              token,

            }),

          }

        );




        const data = await response.json();




        if(!response.ok){

          setError(

            data.message ||
            'Email verification failed.'

          );

          return;

        }




        setSuccess(
          'Email verified successfully.'
        );



      }

      catch(err){


        setError(
          'Unable to connect with server.'
        );


      }

      finally{

        setLoading(false);

      }


    };



    verifyEmail();


  }, [searchParams]);





  return (

    <div className="mx-auto flex max-w-5xl flex-col gap-8 lg:flex-row lg:items-center">


      <div className="flex-1 space-y-4">


        <p className="text-sm font-medium uppercase tracking-[0.3em] text-sky-400">
          Almost there
        </p>


        <h1 className="text-4xl font-semibold text-white sm:text-5xl">
          Verify your email and unlock your personalized feed.
        </h1>


        <p className="max-w-xl text-lg text-slate-400">
          Confirm your email address to activate your Flashly account.
        </p>


      </div>





      <Card className="w-full max-w-md">


        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 text-center">


          {
            loading && (

              <>

                <p className="text-4xl">
                  ⏳
                </p>

                <h2 className="mt-4 text-xl text-white">
                  Verifying email...
                </h2>

              </>

            )
          }




          {
            success && (

              <>

                <p className="text-5xl">
                  ✅
                </p>


                <h2 className="mt-4 text-2xl font-semibold text-white">
                  Email verified
                </h2>


                <p className="mt-3 text-sm text-slate-400">
                  Your account is ready. You can now login.
                </p>


              </>

            )
          }





          {
            error && (

              <>

                <p className="text-5xl">
                  ❌
                </p>


                <h2 className="mt-4 text-2xl font-semibold text-white">
                  Verification failed
                </h2>


                <p className="mt-3 text-sm text-rose-400">
                  {error}
                </p>


              </>

            )
          }



        </div>





        {
          success && (

            <Link

              to="/login"

              className="mt-6 block rounded-full bg-sky-500 px-4 py-3 text-center font-semibold text-slate-950"

            >

              Continue to login

            </Link>

          )
        }




      </Card>


    </div>

  );

}


export default VerifyEmailPage;