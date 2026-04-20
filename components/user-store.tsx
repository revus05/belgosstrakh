"use client";

import { createContext, ReactNode, useContext } from "react"

export type UserData = {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  pinSet: boolean;
  avatarUrl: string | null;
};

const UserContext = createContext<UserData | null>(null);

export function UserStore({
  user,
  children,
}: {
  user: UserData;
  children: ReactNode;
}) {
  return <UserContext.Provider value={user}>{children}</UserContext.Provider>;
}

export function useUser(): UserData {
  const user = useContext(UserContext);
  if (!user) throw new Error("useUser must be used within <UserStore>");
  return user;
}
