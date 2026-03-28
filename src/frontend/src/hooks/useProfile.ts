import { useCallback, useState } from "react";

const NICKNAME_KEY = "spotify_nickname";
const PROFILE_PIC_KEY = "spotify_profile_pic";

export function useProfile() {
  const [nickname, setNicknameState] = useState<string>(
    () => localStorage.getItem(NICKNAME_KEY) ?? "",
  );
  const [profilePic, setProfilePicState] = useState<string>(
    () => localStorage.getItem(PROFILE_PIC_KEY) ?? "",
  );

  const saveNickname = useCallback((name: string) => {
    localStorage.setItem(NICKNAME_KEY, name);
    setNicknameState(name);
  }, []);

  const saveProfilePic = useCallback((dataUrl: string) => {
    localStorage.setItem(PROFILE_PIC_KEY, dataUrl);
    setProfilePicState(dataUrl);
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem(NICKNAME_KEY);
    localStorage.removeItem(PROFILE_PIC_KEY);
    setNicknameState("");
    setProfilePicState("");
  }, []);

  return { nickname, profilePic, saveNickname, saveProfilePic, signOut };
}
