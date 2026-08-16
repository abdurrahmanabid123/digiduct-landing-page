import { LandingConfig } from '../types/landing';

export const defaultLandingConfig: LandingConfig = {
  // Section Visibility Toggles
  sectionVisibility: {
    hero: true,
    demo: true,
    packageOverview: true,
    whatsInside: true,
    productPreview: true,
    whyChoose: true,
    customerReviews: true,
    faq: true,
    order: true,
    stickyBottomBar: true,
  },

  // Brand & Header
  logoText: 'বাংলাদেশের সবচেয়ে বড়',
  logoSubtext: 'DIGIDUCT BD',
  logoImageUrl: '',
  headerNoticeText: '🔥 বিশেষ অফার! সীমিত সময়ের জন্য মেগা প্যাকেজে ৯০% ছাড় চলছে!',
  logoTextSize: 'sm',
  logoTextWeight: 'bold',
  logoSubtextSize: 'base',
  logoSubtextWeight: 'black',
  headerNoticeSize: 'xs',
  headerNoticeWeight: 'bold',
  contactButtonText: 'অর্ডার করুন',
  contactWhatsAppNumber: '01617944964',

  // Hero Section
  heroBadge: '🔥 লিমিটেড টাইম স্পেশাল অফার - আজই ৯০% ছাড়!',
  heroTitle: 'বাংলাদেশের সবচেয়ে বড়',
  heroHighlightText: 'DIGIDUCT BD',
  heroSubTitle: '',
  currentPrice: 199,
  regularPrice: 1999,
  currencySymbol: '৳',
  bannerImageUrl: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1200&q=80',
  heroCtaText: '🛒 এখনই অর্ডার করুন',
  offerEndsInHours: 6,

  // Demo Section
  demoTitle: '🎬 সরাসরি ডেমো ফাইল দেখুন',
  demoSubtitle: 'ক্রয় করার আগেই আমাদের হাই-কোয়ালিটি ফাইলগুলো সরাসরি গুগল ড্রাইভ অথবা ইউটিউব থেকে পরোক্ষভাবে দেখে নিন।',
  googleDriveLink: 'https://drive.google.com',
  youtubeEmbedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',

  // Package Overview Section
  packageSectionTitle: '📦 এই মেগা প্যাকেজে আপনি কী কী পাচ্ছেন?',
  packageSectionSubtitle: 'একটি মাত্র প্যাকেজের ভিতরেই পাবেন এডিটিং এর প্রয়োজনীয় সব প্রিমিয়াম রিসোর্স',
  packages: [
    {
      id: 'p1',
      title: 'ভিডিও এডিটিং রিসোর্স',
      count: '১৫,০০০+',
      description: '4K Cinematic Overlays, Light Leaks, Film Grain, Particle Effects',
      iconName: 'Video'
    },
    {
      id: 'p2',
      title: 'গ্রাফিক্স ডিজাইন প্যাক',
      count: '১০,০০০+',
      description: 'Social Media Templates, PSD Thumbnails, Vector Assets, Posters',
      iconName: 'Palette'
    },
    {
      id: 'p3',
      title: 'সাউন্ড ইফেক্টস (SFX)',
      count: '৫,০০০+',
      description: 'Swoosh, Risers, Cinematic Boom, Whoosh, UI Click Sounds',
      iconName: 'Volume2'
    },
    {
      id: 'p4',
      title: 'প্রিমিয়াম ট্রানজিশন প্যাক',
      count: '২,০০০+',
      description: 'Seamless Zoom, Whip, Blur, Glitch, 3D Page Flip Transitions',
      iconName: 'Sparkles'
    },
    {
      id: 'p5',
      title: 'বাংলা ও ইংরেজি ফন্ট',
      count: '১,৫০০+',
      description: 'প্রিমিয়াম ক্যালিগ্রাফি, টাইপোগ্রাফি ও ট্রেন্ডিং ইউটিউব থাম্বনেল ফন্ট',
      iconName: 'Type'
    },
    {
      id: 'p6',
      title: 'রেডি টেমপ্লেটস',
      count: '১,০০০+',
      description: 'Premiere Pro, After Effects, CapCut & Photoshop Project Files',
      iconName: 'Layout'
    },
    {
      id: 'p7',
      title: 'ভিডিও কোর্স ও টিউটোরিয়াল',
      count: '১৫+ ঘণ্টা',
      description: 'স্টেপ-বাই-স্টেপ মাস্টারক্লাস - ফাস্ট ট্রাক এডিটিং গাইড',
      iconName: 'GraduationCap'
    },
    {
      id: 'p8',
      title: 'প্রিমিয়াম LUTs & Presets',
      count: '৩,০০০+',
      description: 'Cinematic Color Grading LUTs for Premiere, Lightroom & Mobile',
      iconName: 'Sliders'
    }
  ],

  // What's Inside Categories
  insideSectionTitle: '🔍 ফাইলগুলোর বিস্তারিত ক্যাটালগ',
  insideSectionSubtitle: 'ক্যাটাগরি অনুযায়ী সাজানো ফাইলসমূহ সহজে খুঁজে নিন',
  categories: [
    {
      id: 'cat1',
      iconName: 'Film',
      title: 'ভিডিও ভিএফএক্স ও ওভারলে',
      description: '4K রেজ্যুলেশনের ডাস্ট, ফায়ার, স্মোক, সাই-ফাই মোশন গ্রাফিক্স এলিমেন্ট।',
      itemsList: ['4K Film Grain & Dust', 'Light Leaks & Lens Flare', 'Glitch & Cyberpunk Effects', 'Smoke & Fire Animations', 'Retro VHS Effects']
    },
    {
      id: 'cat2',
      iconName: 'Music',
      title: 'নো-কপিরাইট সাউন্ড এইচডি প্যাক',
      description: 'ইউটিউব ও রিলসে নিরাপদে ব্যবহারযোগ্য হাই-ডিফিনিশন সাউন্ড লাইব্রেরি।',
      itemsList: ['Background Ambient Music', 'Cinematic Trailers SFX', 'Whoosh & Swoosh Collection', 'Button Click & Keyboard SFX', 'Nature & Foley Sounds']
    },
    {
      id: 'cat3',
      iconName: 'Image',
      title: 'গ্রাফিক্স ও থাম্বনেল এলিমেন্ট',
      description: 'ইউটিউব ক্রিয়েটরদের জন্য রেডি-টু-ইউজ হাই-কনভার্টিং থাম্বনেল পিএসডি।',
      itemsList: ['Clickbait YouTube Thumbnails PSD', '3D Emojis & Icon Pack', 'Text Effect Styles for Photoshop', 'Social Media Banner Templates', 'PNG Cutouts & Character Assets']
    },
    {
      id: 'cat4',
      iconName: 'Cpu',
      title: 'প্লাগিনস ও প্রিসেট প্যাক',
      description: 'ক্যাপকাট, প্রিমিয়ার প্রো ও আফটার ইফেক্টসের জন্য ওয়ান-ক্লিক প্লাগইন।',
      itemsList: ['Color Grading Cinema LUTs', 'CapCut Viral Text Animations', 'Premiere Pro Title Animation Presets', 'Sound Equalizer Presets', 'Smooth Camera Shake Presets']
    }
  ],

  // Screenshots
  previewSectionTitle: '📸 রিসোর্স প্যাকের ভেতরের স্ক্রিনশট',
  screenshots: [
    {
      id: 's1',
      title: 'গুগল ড্রাইভ হাই-স্পিড এক্সেস ড্যাশবোর্ড',
      imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 's2',
      title: 'ক্যাটাগরি ভিত্তিক সুবিন্যস্ত ফোল্ডার স্ট্রাকচার',
      imageUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 's3',
      title: 'প্রিমিয়াম বাংলা ও ইংলিশ ক্যালিগ্রাফি ফন্ট প্যাক',
      imageUrl: 'https://images.unsplash.com/photo-1542744094-3a31b272c490?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 's4',
      title: 'ইউটিউব থাম্বনেল ও সোশ্যাল মিডিয়া PSD ফাইলস',
      imageUrl: 'https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=800&q=80'
    }
  ],

  // Benefits
  whyChooseSectionTitle: '💡 কেন আপনি এই প্যাকেজটি বেছে নেবেন?',
  benefits: [
    {
      id: 'b1',
      title: 'সময় বাঁচাবে ১০০+ ঘণ্টা',
      description: 'ইন্টারনেটে ঘণ্টার পর ঘণ্টা ফাইল খোঁজার দরকার নেই। সবকিছু এক জায়গায় তৈরি আছে।',
      iconName: 'Clock'
    },
    {
      id: 'b2',
      title: 'টাকা বাঁচাবে ৫০,০০০+ টাকা',
      description: 'আলাদা আলাদা রিসোর্স কিনতে যে হাজার হাজার টাকা খরচ হতো, তা এখন একদম সামান্য খরচে।',
      iconName: 'CircleDollarSign'
    },
    {
      id: 'b3',
      title: 'প্রিমিয়াম কোয়ালিটি ফাইল',
      description: 'প্রতিটি ফাইল হাই-রেজ্যুলেশন ও প্রফেশনাল প্রজেক্টে ব্যবহারের উপযোগী।',
      iconName: 'Award'
    },
    {
      id: 'b4',
      title: 'লাইফটাইম ক্লাউড অ্যাক্সেস',
      description: 'একবার কিনলে সারা জীবনের জন্য ড্রাইভ অ্যাক্সেস পাবেন। ফাইল কখনো মুছে যাবে না।',
      iconName: 'CloudDownload'
    },
    {
      id: 'b5',
      title: 'ইনস্ট্যান্ট ডাউনলোড সুবিধা',
      description: 'পেমেন্ট সম্পন্ন হওয়ার পরপরই সঙ্গে সঙ্গে ডাউনলোড লিংক পেয়ে যাবেন।',
      iconName: 'Zap'
    },
    {
      id: 'b6',
      title: 'নিয়মিত ফ্রি আপডেট',
      description: 'ভবিষ্যতে নতুন নতুন রিসোর্স যোগ হলে কোনো অতিরিক্ত টাকা ছাড়াই পাবেন।',
      iconName: 'RefreshCw'
    }
  ],

  // Reviews
  reviewsSectionTitle: '💬 সন্তুষ্ট গ্রাহকদের মতামত',
  reviews: [
    {
      id: 'r1',
      name: 'তানজিম আহমেদ',
      role: 'ইউটিউবার ও কনটেন্ট ক্রিয়েটর',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      comment: 'ভাই এত কম দামে এত রিচ প্যাকেজ পাব ভাবতেও পারিনি! ভিডিও এডিটিং এ আমার সময় অর্ধেকের বেশি বেঁচে যাচ্ছে। সাউন্ড ইফেক্ট আর ফন্টগুলো জাস্ট অসাধারণ!',
      rating: 5,
      date: 'গতকাল'
    },
    {
      id: 'r2',
      name: 'রাফসান শেখ',
      role: 'ফ্রিল্যান্স ভিডিও এডিটর',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      comment: 'ফাইবার এবং আপওয়ার্কে ক্লায়েন্টের কাজ করতে এই প্যাকটা আমার প্রতিদিন লাগে। ড্রাইভের স্পিড অনেক ভালো, সহজেই সব ফাইল ডাউনলোড করতে পেরেছি।',
      rating: 5,
      date: '২ দিন আগে'
    },
    {
      id: 'r3',
      name: 'সুমাইয়া ফারহানা',
      role: 'গ্রাফিক্স ডিজাইনার',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
      comment: 'বাংলা ফন্ট প্যাক আর PSD থাম্বনেলগুলো চমৎকার। বিকাশ দিয়ে সেন্ড মানি করার ২ মিনিটের মধ্যেই হোয়াটসঅ্যাপে ড্রাইভ লিংক পেয়ে গেছি।',
      rating: 5,
      date: '৪ দিন আগে'
    }
  ],

  // FAQs
  faqSectionTitle: '❓ সাধারণ জিজ্ঞাসিত প্রশ্নাবলী (FAQ)',
  faqs: [
    {
      id: 'f1',
      question: 'আমি কীভাবে এই ফাইলগুলো ডাউনলোড বা ব্যবহার করব?',
      answer: 'পেমেন্ট কনফার্মেশনের পর আপনি একটি গুগল ড্রাইভ লিংক পাবেন। আপনি ফাইলগুলো সরাসরি গুগল ড্রাইভ থেকে দেখতে পারবেন এবং যেকোনো সময় নিজের পিসি বা মোবাইলে ডাউনলোড করে নিতে পারবেন।'
    },
    {
      id: 'f2',
      question: 'এই অ্যাক্সেসের মেয়াদ কতদিন থাকবে?',
      answer: 'এটি লাইফটাইম অ্যাক্সেস। আপনি একবার পারচেজ করলে আজীবন আপনার ড্রাইভে অ্যাক্সেস সেভ থাকবে।'
    },
    {
      id: 'f3',
      question: 'মোবাইল দিয়ে কি এই ফাইলগুলো ব্যবহার করা যাবে?',
      answer: 'হ্যাঁ! ক্যাপকাট, ভিএন বা অন্যান্য মোবাইল এডিটিং অ্যাপে ব্যবহারযোগ্য প্রচুর সাউন্ড ইফেক্ট, ওভারলে, ফন্ট ও প্রিসেট এই প্যাকেজে অন্তর্ভুক্ত আছে।'
    },
    {
      id: 'f4',
      question: 'অর্ডার করার পর কতক্ষণে আমি ফাইল পাব?',
      answer: 'পেমেন্ট সম্পন্ন করে হোয়াটসঅ্যাপে বার্তা পাঠানোর ১ থেকে ৫ মিনিটের মধ্যে আমাদের টিম আপনার পেমেন্ট ভেরিফাই করে সরাসরি এক্সেস লিংক পাঠিয়ে দেবে।'
    },
    {
      id: 'f5',
      question: 'কোনো সমস্যায় পড়লে সাপোর্ট পাওয়া যাবে কি?',
      answer: 'অবশ্যই! আমাদের অফিশিয়াল হোয়াটসঅ্যাপ হেল্পডেস্কে যেকোনো কারিগরি সমস্যা বা ডাউনলোডে অসুবিধার জন্য ২৪/৭ সাপোর্ট পাবেন।'
    }
  ],

  // Payment Numbers
  bkashNumber: '01986110021',
  nagadNumber: '01986110021',
  rocketNumber: '01986110021',

  // WhatsApp Config
  orderWhatsAppNumber: '01617944964',

  // Delivery Access Details & Custom WhatsApp Message Templates
  deliveryAccessLink: 'https://drive.google.com/drive/folders/digiduct-bundle-access',
  deliveryAccessPassword: 'DIGIDUCT@2026',
  deliverySecurityCode: 'SEC-BD-99824',
  whatsappConfirmationTemplate: `আসসালামু আলাইকুম [CUSTOMER_NAME]।
আপনার ডিজিটাল বান্ডেল অর্ডারটি ([ORDER_ID]) আমাদের সিস্টেমে রিসিভ করা হয়েছে।

পেমেন্ট ট্রানজেকশন ID: [TRX_ID]
অর্ডার স্ট্যাটাস: [STATUS]

ধন্যবাদ, 
[BRAND_NAME]`,
  whatsappDeliveryTemplate: `আসসালামু আলাইকুম [CUSTOMER_NAME]।
অভিনন্দন! আপনার ডিজিটাল বান্ডেল মেগা প্যাকেজের এক্সেস সফলভাবে প্রস্তুত করা হয়েছে। 🎉

অর্ডার নম্বর: [ORDER_ID]

🔑 আপনার এক্সেস লিংক: [ACCESS_LINK]
🔐 পাসওয়ার্ড: [PASSWORD]
🛡️ ইউনিক সিকিউরিটি কোড: [SECURITY_CODE]

ধন্যবাদ, 
[BRAND_NAME]`,

  // Footer
  footerCopyright: '© ২০২৬ Digital Hub BD. সর্বস্বত্ব সংরক্ষিত।',
  facebookUrl: 'https://facebook.com',
  privacyPolicyText: 'আমরা আপনার ব্যক্তিগত তথ্যের গোপনীয়তা রক্ষা করতে প্রতিশ্রুতিবদ্ধ। আপনার নাম, ফোন নম্বর ও ইমেইল শুধুমাত্র অর্ডার সংক্রান্ত যোগাযোগ ও প্রোডাক্ট ডেলিভারির কাজে ব্যবহৃত হবে।',
  refundPolicyText: 'যেহেতু এটি একটি ডিজিটাল প্রোডাক্ট এবং আপনি অবিলম্বে ডাউনলোড অ্যাক্সেস পেয়ে যাচ্ছেন, তাই পণ্য ডেলিভারির পর রিফান্ড প্রযোজ্য নয়। তবে ফাইল অ্যাক্সেসে কোনো সমস্যা হলে আমাদের টিম ২৪ ঘণ্টার মধ্যে সমাধান প্রদান করবে।',

  // Admin Security Credentials
  adminUsername: 'admin',
  adminPassword: 'admin1234',
};
