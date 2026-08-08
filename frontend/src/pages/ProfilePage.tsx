import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Card } from '../components/ui';
import { getCurrentUser, AuthUser } from '../services/auth';

const preferences = [
  'Technology',
  'World',
  'Lifestyle',
  'Sports',
];


function ProfilePage() {

  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');


  useEffect(() => {

    async function loadUser() {

      try {

        const response = await getCurrentUser();

        if (response.data.user) {
          setUser(response.data.user);
        }

      } catch (err: any) {

        setError(
          err.response?.data?.message ||
          'Unable to load profile'
        );

      } finally {

        setLoading(false);

      }

    }


    loadUser();

  }, []);



  if (loading) {

    return (

      <div className="flex justify-center py-20">

        <p className="text-slate-400">
          Loading profile...
        </p>

      </div>

    );

  }



  if (error || !user) {

    return (

      <Card>

        <p className="text-rose-400">
          {error || 'User not found'}
        </p>

        <Link
          to="/login"
          className="mt-4 inline-block text-sky-400"
        >
          Go to login
        </Link>

      </Card>

    );

  }



  return (

    <div className="space-y-6">


      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

        <div>

          <p className="text-sm font-medium uppercase tracking-[0.3em] text-sky-400">
            Your profile
          </p>


          <h1 className="mt-2 text-3xl font-semibold text-white">

            Welcome back, {user.full_name || 'User'}.

          </h1>


        </div>


        <Link
          to="/settings"
          className="rounded-full border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:border-sky-400"
        >

          Edit profile

        </Link>


      </div>





      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">



        <Card className="space-y-5">


          <div className="flex items-center gap-4">


            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sky-500/15 text-2xl font-semibold text-sky-300">

              {
                user.full_name
                ? user.full_name.charAt(0).toUpperCase()
                : user.email.charAt(0).toUpperCase()
              }

            </div>



            <div>


              <h2 className="text-xl font-semibold text-white">

                {user.full_name || 'Flashly User'}

              </h2>



              <p className="text-sm text-slate-400">

                {user.email}

              </p>


              <div className="mt-2">

                {
                  user.is_verified ?

                  <Badge>
                    Verified
                  </Badge>

                  :

                  <Badge>
                    Not verified
                  </Badge>

                }


              </div>


            </div>


          </div>





          <div>


            <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">

              Bio

            </h3>


            <p className="mt-2 text-sm leading-6 text-slate-400">

              News reader and Flashly member.

            </p>


          </div>





          <div>


            <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">

              Preferences

            </h3>


            <div className="mt-3 flex flex-wrap gap-2">


              {
                preferences.map((item)=>(

                  <Badge key={item}>
                    {item}
                  </Badge>

                ))
              }


            </div>


          </div>



        </Card>





        <Card>


          <h2 className="text-xl font-semibold text-white">

            Profile summary

          </h2>



          <div className="mt-6 grid gap-4 sm:grid-cols-2">



            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">

              <p className="text-sm text-slate-400">

                Account Status

              </p>


              <p className="mt-2 text-xl font-semibold text-white">

                {
                  user.is_verified
                  ? 'Active'
                  : 'Pending verification'
                }

              </p>


            </div>





            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">

              <p className="text-sm text-slate-400">

                Email

              </p>


              <p className="mt-2 text-sm font-semibold text-white break-all">

                {user.email}

              </p>


            </div>



          </div>


        </Card>




      </div>



    </div>

  );

}


export default ProfilePage;