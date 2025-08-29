import React, { useState, useEffect } from 'react';

// A simple client-side JWT decoder
function jwtDecode(token: string) {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch (e) {
    console.error("Error decoding JWT", e);
    return null;
  }
}

interface User {
  name: string;
  email: string;
  picture: string;
}

function App() {
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        return JSON.parse(storedUser);
      } catch (e) {
        // If parsing fails, remove the invalid item
        localStorage.removeItem('user');
      }
    }
    return null;
  });

  // Handles the response from Google Sign-In
  function handleCredentialResponse(response: any) {
    const decoded: any = jwtDecode(response.credential);
    if (decoded) {
      const newUser: User = {
        name: decoded.name,
        email: decoded.email,
        picture: decoded.picture,
      };
      setUser(newUser);
      localStorage.setItem('user', JSON.stringify(newUser));
    }
  }

  // Handles user sign-out
  function handleSignOut() {
    // @ts-ignore
    if (window.google && window.google.accounts && window.google.accounts.id) {
        // @ts-ignore
        window.google.accounts.id.disableAutoSelect();
    }
    setUser(null);
    localStorage.removeItem('user');
  }

  useEffect(() => {
    // Initialize Google Sign-In only if the user is not logged in
    if (!user) {
      // @ts-ignore
      if (window.google && window.google.accounts && window.google.accounts.id) {
        // @ts-ignore
        window.google.accounts.id.initialize({
          // IMPORTANT: Replace with your actual Google Client ID
          client_id: 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com',
          callback: handleCredentialResponse,
        });

        const signInButtonContainer = document.getElementById('google-signin-button');

        if (signInButtonContainer) {
            // @ts-ignore
            window.google.accounts.id.renderButton(
              signInButtonContainer,
              { theme: 'filled_blue', size: 'large', type: 'standard', text: 'signin_with', shape: 'pill' }
            );
        }
      }
    }
  }, [user]);

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <header className="bg-white dark:bg-gray-800 shadow">
        <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">CBB Ops</h1>
          {user && (
            <div className="flex items-center space-x-4">
              <span className="hidden sm:inline" aria-label={`Welcome, ${user.name}`}>Welcome, {user.name}</span>
              <img src={user.picture} alt="User profile" className="w-10 h-10 rounded-full" />
              <button
                onClick={handleSignOut}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg shadow-lg transition duration-300 ease-in-out transform hover:scale-105"
                aria-label="Sign out"
              >
                Sign Out
              </button>
            </div>
          )}
        </nav>
      </header>
      <main className="container mx-auto px-6 py-8">
        {!user ? (
          <div className="text-center">
            <h2 className="text-4xl font-extrabold mb-4">Welcome to Coastal Bend Builders Operations</h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
              Streamlining construction management from bid to completion.
            </p>
            <div id="google-signin-button" className="flex justify-center" aria-label="Google Sign-In button container"></div>
          </div>
        ) : (
          <div className="text-center">
             <h2 className="text-4xl font-extrabold mb-4">Dashboard</h2>
             <p className="text-lg text-gray-600 dark:text-gray-400">
              You are successfully signed in. The main application features will be displayed here.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
