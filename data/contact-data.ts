export interface ContactInfo {
  address: string;
  phone: string;
  email: string;
}

export interface SocialLink {
  platform: string;
  url: string;
  icon: string;
}

export const contactData: ContactInfo = {
  address: "Wolita Soddo, Soddo",
  phone: "+251116612627",
  email: "endriashotel@gmail.com"
};

export const socialLinks: SocialLink[] = [
  {
    platform: "Facebook",
    url: "#",
    icon: "fab fa-facebook"
  },
  {
    platform: "Instagram",
    url: "#",
    icon: "fab fa-instagram"
  },
  {
    platform: "Twitter",
    url: "#",
    icon: "fab fa-twitter"
  },
  {
    platform: "LinkedIn",
    url: "#",
    icon: "fab fa-linkedin"
  }
];

export const developerInfo = {
  name: "HabKal",
  url: "https://habkal.com/"
};
