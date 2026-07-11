"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import UserService from "@/services/base/UserService";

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

  useEffect(() => {
    loadUserData();

    const handleProfileUpdate = () => {
      loadUserData();
    };

    window.addEventListener("profileUpdated", handleProfileUpdate);
    return () => window.removeEventListener("profileUpdated", handleProfileUpdate);
  }, []);

  const loadUserData = async () => {
    try {
      const role = localStorage.getItem("userRole");
      setUserRole(role);

      const profile = await UserService.getUserProfile() as UserProfile;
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
      }
    } catch (error) {
      const username = localStorage.getItem("username");
      if (username) setUserName(username);
    } finally {
      setLoading(false);
    }
  };

  const goToProfile = () => {
    if (!userRole) {
      router.push("/login");
      return;
    }
    const profileRoute = userRole === "personel" ? "/supervisor/profile" : `/${userRole}/profile`;
    router.push(profileRoute);
  };

  const getInitials = () => {
    if (!userName) return "K";
    const names = userName.split(" ");
    if (names.length >= 2) return `${names[0][0]}${names[1][0]}`.toUpperCase();
    return userName[0]?.toUpperCase() || "K";
  };

  return (
    <div className="flex items-center gap-3 cursor-pointer" onClick={goToProfile}>
      <div className="flex flex-col items-end">
        <span className="font-semibold text-gray-800 text-[15px] leading-none">
          {loading ? "Yükleniyor..." : userName}
        </span>
        <small className="text-gray-500">{loading ? "" : userEmail}</small>
      </div>
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-600 to-gray-800 shadow-md flex items-center justify-center text-white font-semibold">
        {loading ? "..." : getInitials()}
      </div>
    </div>
  );
}
