import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { SecurityMeasures } from '../SecurityMeasures';
import { Button } from '@/components/ui/button';
import { ShieldCheck, LogOut } from 'lucide-react';
import {
  useUser,
  SignInButton,
  SignUpButton,
  UserButton,
} from "@clerk/react";

export const Navbar = () => {
  const { user, setRole } = useAuth();
  const { isLoaded, isSignedIn } = useUser();
  const navigate = useNavigate();

  return (
    <nav className="bg-black text-white p-4 sticky top-0 z-50">
      <div className="container mx-auto flex justify-between items-center">
        <div className="flex items-center gap-6">
          <Link to="/" className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <ShieldCheck className="text-green-500" size={28} />
            <span>Secure<span className="font-light">Ride</span></span>
          </Link>
          <div className="hidden sm:block">
            <SecurityMeasures />
          </div>
        </div>
        <div className="flex gap-4 items-center">

          <div className="flex items-center gap-4">
            {isLoaded && !isSignedIn && (
              <>
                <SignInButton mode="modal">
                  <Button variant="ghost" className="text-white hover:text-white hover:bg-zinc-800">Log in</Button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <Button className="bg-white text-black hover:bg-zinc-200 rounded-full font-semibold px-6">Sign up</Button>
                </SignUpButton>
              </>
            )}
            
            {isLoaded && isSignedIn && (
              <div className="flex items-center gap-2">
                {user && (
                  <div className="bg-zinc-800 rounded-full p-1 flex items-center text-sm font-medium mr-2">
                    <button 
                      onClick={() => { setRole('rider'); navigate('/rider-dashboard'); }}
                      className={`px-3 py-1 rounded-full transition-colors ${user.role === 'rider' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'}`}
                    >
                      Rider
                    </button>
                    <button 
                      onClick={() => { setRole('driver'); navigate('/driver-dashboard'); }}
                      className={`px-3 py-1 rounded-full transition-colors ${user.role === 'driver' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'}`}
                    >
                      Driver
                    </button>
                  </div>
                )}
                <div className="relative z-[9999] border-2 border-green-500 rounded-full p-0.5 bg-white">
                  <UserButton afterSignOutUrl="/" />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
