const tag = {
  uiux: { fa: "UI/UX", en: "UI/UX" },
  responsive: { fa: "ریسپانسیو", en: "Responsive" },
  design: { fa: "طراحی", en: "Designs" },
  animation: { fa: "انیمیشن", en: "Animation" },
  modern: { fa: "مدرن", en: "Modern" },
};

export const projects = [
  {
    title: { fa: "Glassi Dashboard", en: "Glassi Dashboard" },
    description: {
      fa: "داشبورد شیشه‌ای که با هدف UI/UX و انیمیشن‌های خوب طراحی کردم.",
      en: "A glassmorphism dashboard I designed with a focus on UI/UX and smooth animations.",
    },
    tags: [tag.uiux, tag.responsive],
    image: "projects/glassi-dashboard.webp",
    link: "https://daniyyl.github.io/Glassi-Dashbord/",
  },
  {
    title: { fa: "CursorKit", en: "CursorKit" },
    description: {
      fa: "پکی از کرسرهای انیمیشنی و قابل کاستوم، با کپی کردن راحت استفاده می‌شن.",
      en: "A pack of animated, customizable cursors that are easy to copy and use.",
    },
    tags: [tag.design, tag.animation],
    image: "projects/cursorkit.webp",
    link: "https://daniyyl.github.io/CursorKit/",
  },
  {
    title: { fa: "Corner Background", en: "Corner Background" },
    description: {
      fa: "نمونه بک‌گراندهای گوشه‌ای مدرن برای ایده گرفتن و کپی راحت.",
      en: "Modern corner background examples for inspiration and easy copying.",
    },
    tags: [tag.design, tag.modern],
    image: "projects/corner-background.webp",
    link: "https://daniyyl.github.io/corner-background/",
  },
];
