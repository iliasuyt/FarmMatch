export type ProfileInput = {
  email: string;
  name: string;
  farmName: string;
  location: string;
  region: string;
  searchRegion: string | null;
};

export type Profile = ProfileInput & { id: string };
export type Session = { token: string; user: Profile };
