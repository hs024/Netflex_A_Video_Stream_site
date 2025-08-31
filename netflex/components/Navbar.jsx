// components/Navbar.jsx
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { Menu, X } from "lucide-react"; // for mobile icons

export default function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        setUser(user);

        const { data, error } = await supabase
          .from("users")
          .select("name, is_admin")
          .eq("id", user.id)
          .single();

        if (!error && data) {
          setUser((prev) => ({ ...prev, name: data.name }));
          setIsAdmin(data.is_admin);
        }
      }
    };

    getUser();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <nav className="bg-black text-white px-6 py-4 flex items-center justify-between relative">
      {/* Logo */}
      <Link href="/" className="text-2xl font-bold text-red-600">
        Netflex
      </Link>

      {/* Desktop Menu */}
      <div className="hidden md:flex items-center space-x-4">
        <Link href="/" className="hover:underline">
          Home
        </Link>

        {isAdmin && (
          <Link href="/dashboard" className="hover:underline">
            Admin
          </Link>
        )}

        {user && (
          <span className="text-sm text-gray-300">
            Hi, {user.name || user.email}
          </span>
        )}

        <button
          onClick={handleLogout}
          className="bg-red-600 px-3 py-1 rounded hover:bg-red-700"
        >
          Logout
        </button>
      </div>

      {/* Mobile Menu Button */}
      <button
        onClick={() => setOpen(!open)}
        className="md:hidden text-white focus:outline-none"
      >
        {open ? <X size={28} /> : <Menu size={28} />}
      </button>

      {/* Mobile Dropdown */}
      {open && (
        <div className="absolute top-full left-0 w-full bg-black flex flex-col items-start px-6 py-4 space-y-3 md:hidden z-50">
          <Link
            href="/"
            className="hover:underline"
            onClick={() => setOpen(false)}
          >
            Home
          </Link>

          {isAdmin && (
            <Link
              href="/dashboard"
              className="hover:underline"
              onClick={() => setOpen(false)}
            >
              Admin
            </Link>
          )}

          {user && (
            <span className="text-sm text-gray-300">
              Hi, {user.name || user.email}
            </span>
          )}

          <button
            onClick={() => {
              setOpen(false);
              handleLogout();
            }}
            className="bg-red-600 px-3 py-1 rounded hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
