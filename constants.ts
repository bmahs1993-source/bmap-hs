
import { SchoolData } from './types';

export const INITIAL_SCHOOL_DATA: SchoolData = {
  schoolName: "বাগপুর মাছুম আলী প্রামাণিক উচ্চ বিদ্যালয়",
  address: "Bagpur, Pirganj, Rangpur, Bangladesh",
  phone: "017XX-XXXXXX",
  email: "contact@bmahs.edu.bd",
  
  // Identity Defaults
  motto: "Education | Discipline | Character",
  eiin: "127260",

  // Location & Media Defaults
  locationText: "Bagpur, Pirganj, Rangpur, Bangladesh",
  locationMapUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d115041.56581121081!2d89.17641888069695!3d25.752355447171544!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39ed09689452b46d%3A0xc3b53f6834d9a40!2sRangpur!5e0!3m2!1sen!2sbd!4v1710000000000!5m2!1sen!2sbd",
  nationalAnthemYoutubeId: "UoX7o_SkaS0",
  
  // Admin Credentials Defaults
  adminUsername: "0000",
  adminPassword: "0000",
  adminResetCode: "998877",
  adminProfilePic: "/favicon.png",
  adminProfilePicFit: 'cover',
  adminMemo: "Admin Portal is active. Ensure all sensitive documents are uploaded to the secure 'Office' partition.",

  // Public Office Access
  officeAccessUser: "office",
  officeAccessPass: "office123",

  // Attendance Defaults
  attendanceUrl: "",
  isAttendancePublic: false,

  // Mobile App Settings Defaults
  appDownloadUrl: "https://example.com/app.apk",
  appVersion: "1.0.2",
  appSize: "15.4 MB",

  logoUrl: "/favicon.png",
  logoFit: 'contain',
  loadingLogoUrl: "/favicon.png",
  loadingLogoFit: 'contain',
  marqueeText: "২০২৬ শিক্ষাবর্ষে ষষ্ঠ থেকে নবম শ্রেণিতে ভর্তি বিজ্ঞপ্তি প্রকাশিত হয়েছে। এস.এস.সি প্রি-টেস্ট পরীক্ষা ২০২৬ এর রুটিন দেখুন।",
  tickerConfig: {
    speed: 25,
    backgroundColor: "#f8fafc",
    textColor: "#004071",
    fontSize: "14px",
    fontWeight: "900"
  },
  themeConfig: {
    primaryTextColor: "#334155",
    secondaryTextColor: "#64748b",
    headingColor: "#004071",
    navTextColor: "#ffffff",
    footerTextColor: "#ffffff",
    accentColor: "#4ade80",
    backgroundColor: "#f8fafc",
    isDarkMode: false,
    headerFontSize: "clamp(1.5rem, 5vw, 3rem)"
  },
  
  stats: {
    students: "3000+",
    teachers: "70",
    staff: "25",
    buildings: "4"
  },
  newsEvents: [
    {
      id: 'e1',
      title: 'Inauguration of New Building',
      date: 'March 15, 2024',
      imageUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=800',
      content: 'We are proud to announce the formal inauguration of our newly constructed 4-story academic building.'
    },
    {
      id: 'e2',
      title: 'Book Distribution Festival',
      date: 'January 1, 2024',
      imageUrl: 'https://images.unsplash.com/photo-1544377193-33dcf4d68fb5?q=80&w=800',
      content: 'Textbook festival for the new academic session was celebrated with enthusiasm.'
    }
  ],

  aboutContent: "বাগপুর মাছুম আলী প্রামাণিক উচ্চ বিদ্যালয় রংপুরের অন্যতম মর্যাদাপূর্ণ এবং গুরুত্বপূর্ণ শিক্ষা প্রতিষ্ঠান। এটি রংপুর শহরের প্রাণকেন্দ্রে ১.০০ একর জমির ওপর অবস্থিত। বাগপুর মাছুম আলী প্রামাণিক উচ্চ বিদ্যালয় ১৯৯৮ সালে প্রতিষ্ঠিত হয়।",
  administrationContent: "The institution is governed by a Board of Directors headed by the Deputy Commissioner (DC) of Rangpur. Our administrative team ensures smooth operations and maintains the highest standards of educational integrity.",
  
  academicsContent: "We follow the national curriculum of Bangladesh (NCTB) for both School and College sections. Our academic program is designed to foster critical thinking, creativity, and a deep understanding of core subjects.",
  syllabuses: [],
  classRoutines: [],
  classTeachers: [],
  classInfoLinks: [],
  isStudentInfoEnabled: true,
  useCalculatedStudentCount: false,

  headTeacher: {
    id: 'f1',
    name: 'Md. Head Master Name',
    designation: 'Head Master',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop'
  },
  assistantHeadTeachers: [
    {
      id: 'f2',
      name: 'Md. Assistant Head Master',
      designation: 'Assistant Head Master',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=200&auto=format&fit=crop'
    }
  ],
  committeeMembers: [],
  governingBody: [],

  coCurricularContent: "বাগপুর মাছুম আলী প্রামাণিক উচ্চ বিদ্যালয়ে আমরা শিক্ষার্থীদের সর্বাঙ্গীণ উন্নয়নে বিশ্বাস করি। আমাদের সহ-শিক্ষা কার্যক্রমের মধ্যে রয়েছে বিতর্ক, স্কাউটিং, খেলাধুলা, সাংস্কৃতিক অনুষ্ঠান এবং বিজ্ঞান ক্লাব।",
  
  admissionInfo: "বাগপুর মাছুম আলী প্রামাণিক উচ্চ বিদ্যালয়ে ভর্তি মেধার ভিত্তিতে হয়। প্রাথমিক শ্রেণির (কেজি থেকে পঞ্চম শ্রেণি) জন্য ভর্তি সাধারণত লটারি বা পরীক্ষার মাধ্যমে হয়। উচ্চতর শ্রেণির জন্য প্রতি বছর ডিসেম্বরে আনুষ্ঠানিক ভর্তি পরীক্ষা নেওয়া হয়।",
  admissionFormUrl: "https://docs.google.com/forms/u/0/",
  admissionButtonText: "Apply Online Now",
  isAdmissionOpen: true,

  banners: [
    {
      id: '1',
      imageUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=1200',
      title: 'বাগপুর মাছুম আলী প্রামাণিক উচ্চ বিদ্যালয়',
      subtitle: 'Education | Discipline | Character'
    }
  ],
  notices: [
    {
      id: 'n1',
      title: '২০২৬ শিক্ষাবর্ষে মাধ্যমিক শাখায় ভর্তি পরীক্ষার ফলাফল ও ভর্তি সংক্রান্ত বিজ্ঞপ্তি',
      date: 'December 20, 2025',
      content: 'ফলাফল ও ভর্তি সংক্রান্ত বিস্তারিত তথ্য এখানে পাওয়া যাবে।',
      important: true,
    }
  ],
  exams: [],
  results: [],
  sections: [
    {
      id: 'headMasterMsg',
      title: 'Head Master Message',
      body: 'Welcome to our institution. We are committed to providing the best education and building a brighter future for our students.'
    },
    {
      id: 'assistantHeadMasterMsg',
      title: 'Assistant Head Master Message',
      body: 'Education is the light that guides us. Our mission is to illuminate the minds of our students through discipline and academic excellence.'
    }
  ],
  faculty: [
    {
      id: 'f1',
      name: 'Md. Head Master Name',
      designation: 'Head Master',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop'
    },
    {
      id: 'f2',
      name: 'Md. Assistant Head Master',
      designation: 'Assistant Head Master',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=200&auto=format&fit=crop'
    }
  ],
  gallery: [
    {
      id: 'g1',
      url: 'https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=1200',
      type: 'image',
      caption: 'Main Academic Building Campus View'
    },
    {
      id: 'g2',
      url: 'https://images.unsplash.com/photo-1544377193-33dcf4d68fb5?q=80&w=1200',
      type: 'image',
      caption: 'School Campus Activity'
    }
  ],
  galleryFolders: [],
  applications: [],
  officeDriveLinks: [],
  officeProfiles: [
    { id: '1', title: 'NCTB Official', url: 'https://nctb.gov.bd/', type: 'govt_portal', description: 'Curriculum and Textbook Board' },
    { id: '2', title: 'DSHE Portal', url: 'https://dshe.gov.bd/', type: 'govt_portal', description: 'Secondary and Higher Education' }
  ],
  officeFolders: [],
  homeNotification: {
    id: 'welcome-notif',
    title: 'Welcome to BMAHS',
    message: 'বাগপুর মাছুম আলী প্রামাণিক উচ্চ বিদ্যালয়ের অফিসিয়াল ওয়েবসাইটে আপনাকে স্বাগতম। আমাদের সর্বশেষ সংবাদ এবং নোটিশের সাথে আপডেট থাকুন।',
    isActive: true,
    buttonText: 'OK, Got it',
    laterButtonText: 'Later',
    imageUrl: '/favicon.png'
  },
  teacherPortalLinks: [],
  footerContent: "বাগপুর মাছুম আলী প্রামাণিক উচ্চ বিদ্যালয় মানসম্মত শিক্ষা প্রদান এবং উৎকর্ষের পরিবেশ গড়ে তুলতে প্রতিশ্রুতিবদ্ধ। আগামী দিনের ভবিষ্যৎ নেতা গড়ে তোলার আমাদের যাত্রায় আমাদের সাথে যোগ দিন।",
  footerLinks: [
    { title: "NCTB", url: "https://nctb.gov.bd/" },
    { title: "DSHE", url: "https://dshe.gov.bd/" },
    { title: "Education Board", url: "http://www.educationboard.gov.bd/" }
  ],
  copyrightText: "© ২০২৬ বাগপুর মাছুম আলী প্রামাণিক উচ্চ বিদ্যালয়। সর্বস্বত্ব সংরক্ষিত।"
};

export const STORAGE_KEY = 'cscr_school_data_v7';
export const ADMIN_CREDENTIALS = {
  username: '0000',
  password: '0000'
};

export const CLASS_LIST = ['All', 'KG', 'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'HSC 1st', 'HSC 2nd'];
export const SECTION_LIST = ['All', 'Morning', 'Day'];
