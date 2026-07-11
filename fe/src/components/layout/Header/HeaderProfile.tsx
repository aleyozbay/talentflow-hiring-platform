"use client";
import React, { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import UserService from "@/services/base/UserService";
import Image from "next/image";
import { ICON_EXIT } from "@/constants/ImageLocations";

interface UserProfile {
  firstName?: string;
  lastName?: string;
  username?: string;
  email?: string;
}

export default function HeaderProfile() {
  const router = useRouter();
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("Kullanıcı");
  const [userEmail, setUserEmail] = useState<string>("email@example.com");
  const [loading, setLoading] = useState(true);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDropdownOpen]);

  useEffect(() => {
    loadUserData();

    // Profile güncelleme event'ini dinle
    const handleProfileUpdate = () => {
      console.log("Profile update event received, reloading user data...");
      loadUserData();
    };

    window.addEventListener("profileUpdated", handleProfileUpdate);

    // Cleanup
    return () => {
      window.removeEventListener("profileUpdated", handleProfileUpdate);
    };
  }, []);

  const loadUserData = async () => {
    try {
      const role = localStorage.getItem("userRole");
      setUserRole(role);

      const profile = (await UserService.getUserProfile()) as UserProfile;

      if (profile) {
        if (profile.firstName && profile.lastName) {
          setUserName(`${profile.firstName} ${profile.lastName}`);
        } else if (profile.firstName) {
          setUserName(profile.firstName);
        } else if (profile.username) {
          setUserName(profile.username);
        }
        if (profile.email) {
          setUserEmail(profile.email);
        }

        console.log("HeaderProfile updated:", {
          name: `${profile.firstName} ${profile.lastName}`,
          email: profile.email,
        });
      }
    } catch (error) {
      console.error("HeaderProfile error:", error);
      const username = localStorage.getItem("username");
      if (username) {
        setUserName(username);
      }
    } finally {
      setLoading(false);
    }
  };

  const goToProfile = () => {
    if (!userRole) {
      router.push("/login");
    } else {
      const profileRoute =
        userRole === "personel"
          ? "/supervisor/profile"
          : `/${userRole}/profile`;
      router.push(profileRoute);
    }
    setIsDropdownOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("userRole");
    localStorage.removeItem("kvkkAccepted");
    router.push("/login");
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const getInitials = () => {
    if (userName === "Kullanıcı") return "K";
    const names = userName.split(" ");
    if (names.length >= 2) {
      return `${names[0][0]}${names[1][0]}`.toUpperCase();
    }
    return userName[0]?.toUpperCase() || "K";
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <div
        className={`flex items-center gap-3 cursor-pointer p-3 rounded-xl transition-all duration-200 ${
          isDropdownOpen ? "bg-gray-200 shadow-sm" : "hover:bg-gray-100"
        }`}
        onClick={toggleDropdown}
      >
        <div className="flex flex-col items-end">
          <span className="font-semibold text-gray-800 text-[15px] leading-none">
            {loading ? "Yükleniyor..." : userName}
          </span>
        </div>

        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-600 to-gray-800 shadow-md flex items-center justify-center text-white font-semibold">
          {loading ? "..." : getInitials()}
        </div>
      </div>

      {isDropdownOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50">
          <button
            onClick={goToProfile}
            className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-3 transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
            Profil
          </button>
          <div className="border-t border-gray-200 my-1"></div>
          <button
            onClick={handleLogout}
            className="w-full px-4 py-2.5 text-left text-sm text-[#B91C1C] hover:bg-red-50 flex items-center gap-3 transition-colors"
          >
            <div className="w-5 h-5 flex items-center justify-center">
              <Image
                src={ICON_EXIT}
                alt="Çıkış"
                width={20}
                height={20}
                className="object-contain"
              />
            </div>
            Çıkış Yap
          </button>
        </div>
      )}
    </div>
  );
}
