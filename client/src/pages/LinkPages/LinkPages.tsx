import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../api/AxiosInstance";

function LinkPages() {
  const { username } = useParams();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get(`/profile/${username}`)
        setProfile(response.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [username]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-950 text-white">
        Loading...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-950 text-white">
        <div className="text-center">
          <h1 className="text-3xl font-bold">User not found</h1>
          <p className="mt-2 text-gray-400">
            @{username} doesn't exist.
          </p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-950 px-4 py-10 text-white">
      <div className="mx-auto max-w-xl">

        {/* Profile */}
        <div className="text-center">

          {/* Avatar */}
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-indigo-500 text-3xl font-bold">
            {profile.username?.charAt(0).toUpperCase()}
          </div>

          <h1 className="mt-4 text-2xl font-bold">
            @{profile.username}
          </h1>

          {profile.bio && (
            <p className="mx-auto mt-2 max-w-md text-sm text-gray-400">
              {profile.bio}
            </p>
          )}
        </div>

        {/* Links */}
        <div className="mt-8 space-y-4">
          {profile.links?.map((link) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="
                block rounded-xl
                border border-gray-800
                bg-gray-900
                px-5 py-4
                text-center
                font-medium
                text-white
                transition
                hover:-translate-y-0.5
                hover:border-gray-700
                hover:bg-gray-800
              "
            >
              {link.title}
            </a>
          ))}
        </div>

        {/* Notes */}
        {profile.notes?.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-500">
              Notes
            </h2>

            <div className="space-y-4">
              {profile.notes.map((note) => (
                <article
                  key={note.id}
                  className="
                    rounded-xl
                    border border-gray-800
                    bg-gray-900
                    p-5
                  "
                >
                  <h3 className="font-semibold text-white">
                    {note.title}
                  </h3>

                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-400">
                    {note.content}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Footer */}
        <p className="mt-12 text-center text-xs text-gray-600">
          @{profile.username}
        </p>
      </div>
    </main>
  );
}

export default LinkPages;