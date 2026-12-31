/* =========================================================
   Eduvia — Curated Student Benefits Dataset
   ========================================================= */

window.EDUVIA_CATEGORIES = [
  { id: 'all', label: 'All Benefits' },
  { id: 'scholarships', label: 'Scholarships & Aid' },
  { id: 'tech', label: 'Tech & Software' },
  { id: 'transit', label: 'Transit & Mobility' },
  { id: 'housing', label: 'Food & Housing' },
  { id: 'health', label: 'Health & Wellness' },
  { id: 'career', label: 'Career & Learning' }
];

window.EDUVIA_DOCUMENTS = [
  {
    id: 'edu-email',
    title: 'Verified .edu Email Address',
    sub: 'Your official university or college email address used for instant academic verification across software, cloud, and transit portals.',
    format: 'Email Verification',
    required: true,
    usedFor: 'Tech Perks, Transit, Instant Approvals'
  },
  {
    id: 'student-id',
    title: 'Valid Student ID Card (Front & Back)',
    sub: 'A clear photo or PDF scan showing your full name, institution logo, and active semester validity date.',
    format: 'PDF / JPG / PNG · max 2 MB',
    required: true,
    usedFor: 'Transit Passes, Discounts, Campus Aid'
  },
  {
    id: 'enrollment-letter',
    title: 'Enrollment Verification Letter',
    sub: 'Official letter downloaded from your registrar portal confirming active full-time or part-time enrollment for the current term.',
    format: 'PDF · max 2 MB',
    required: true,
    usedFor: 'Scholarships, Grants, Housing Aid'
  },
  {
    id: 'transcript',
    title: 'Unofficial Academic Transcript',
    sub: 'Recent grade report displaying your cumulative GPA, completed courses, and academic standing for merit reviews.',
    format: 'PDF · max 5 MB',
    required: true,
    usedFor: 'Merit Scholarships & Research Stipends'
  },
  {
    id: 'financial-aid-letter',
    title: 'Financial Aid Award Summary',
    sub: 'Latest financial aid statement or income summary verifying eligibility for need-based grants and living assistance.',
    format: 'PDF · max 3 MB',
    required: false,
    usedFor: 'Need-Based Aid, Meal & Rent Relief'
  },
  {
    id: 'resume',
    title: 'Updated 1-Page Student Resume',
    sub: 'Concise summary of coursework, projects, internships, and volunteer leadership to speed up grant and fellowship forms.',
    format: 'PDF · max 2 MB',
    required: false,
    usedFor: 'Travel Grants, Fellowships & Career Aid'
  },
  {
    id: 'lease-utility',
    title: 'Lease Agreement or Utility Bill',
    sub: 'Current rental agreement or recent utility statement in your name when applying for off-campus housing or utility relief.',
    format: 'PDF / JPG · max 3 MB',
    required: false,
    usedFor: 'Off-Campus Rent & Utility Micro-Grants'
  },
  {
    id: 'personal-statement',
    title: 'Personal Impact Statement (Draft)',
    sub: 'Short 300–500 word essay highlighting your academic goals, community contribution, or project plans for scholarship committees.',
    format: 'DOCX / PDF · text copy',
    required: false,
    usedFor: 'Merit & First-Gen Scholarships'
  }
];

window.EDUVIA_UPDATES = [
  {
    id: 'upd-horizon-deadline',
    type: 'urgent',
    badge: 'Urgent',
    title: 'Horizon Academic Merit Scholarship closes soon',
    detail: 'Submit your 400-word impact statement and unofficial transcript before January 18 to be considered for the $3,500/yr award.',
    date: 'Due Jan 18',
    actionLabel: 'Open Scholarship',
    benefitId: 'merit-scholars-grant'
  },
  {
    id: 'upd-laptop-fund',
    type: 'new',
    badge: 'New',
    title: 'Hardware & Laptop Subsidy window reopened',
    detail: 'Eligible students can now request up to $500 toward essential laptops, tablets, or assistive coursework technology.',
    date: 'Updated Dec 29',
    actionLabel: 'View Benefit',
    benefitId: 'laptop-device-subsidy'
  },
  {
    id: 'upd-transit-renewal',
    type: 'reminder',
    badge: 'Reminder',
    title: 'Activate your Spring 2027 Metro & Bus Pass',
    detail: 'Link your current student ID in the regional transit app to keep unlimited 50%-off campus rides active next term.',
    date: 'Spring Term',
    actionLabel: 'Check Pass',
    benefitId: 'metro-campus-pass'
  },
  {
    id: 'upd-doc-vault',
    type: 'tip',
    badge: 'Tip',
    title: 'Upload your Enrollment Verification Letter once',
    detail: 'Keep a PDF under 2 MB ready in your Document Vault to finish merit, housing, and travel grant applications in minutes.',
    date: 'Quick Tip',
    actionLabel: 'Open Documents',
    navTarget: 'guides'
  }
];

window.EDUVIA_BENEFITS = [
  {
    id: 'merit-scholars-grant',
    title: 'Horizon Academic Merit Scholarship',
    provider: 'Horizon Education Foundation',
    category: 'scholarships',
    valueLabel: '$3,500 / yr',
    estimatedSavings: 3500,
    deadline: '2027-01-18',
    effort: 'Medium',
    internationalEligible: true,
    instantClaim: false,
    needBased: false,
    degrees: ['undergraduate', 'graduate'],
    enrollments: ['full-time'],
    minGpa: 3.3,
    tags: ['Merit Award', 'Renewable', 'International OK'],
    summary: 'Annual tuition scholarship recognizing strong academic progress, community impact, or applied project leadership across any major.',
    requirements: [
      'Unofficial academic transcript (3.3+ GPA)',
      'Short 400-word personal impact statement',
      'Enrollment verification for the 2026–2027 term'
    ],
    steps: [
      'Confirm your current GPA and download your unofficial transcript.',
      'Draft your 400-word statement focusing on one meaningful initiative.',
      'Submit the online application before the January deadline.'
    ],
    officialUrl: 'https://studentaid.gov/'
  },
  {
    id: 'first-gen-bridge',
    title: 'First-Gen Student Success Grant',
    provider: 'National Access Initiative',
    category: 'scholarships',
    valueLabel: '$2,500 grant',
    estimatedSavings: 2500,
    deadline: '2027-01-25',
    effort: 'Medium',
    internationalEligible: false,
    instantClaim: false,
    needBased: true,
    degrees: ['undergraduate', 'highschool'],
    enrollments: ['full-time', 'part-time'],
    minGpa: 2.5,
    tags: ['Need-Based', 'Books & Tuition'],
    summary: 'Direct financial assistance covering textbooks, lab fees, and tuition gaps for first-generation college students.',
    requirements: [
      'Financial aid award letter or income summary',
      'Enrollment confirmation (full-time or part-time)',
      'Brief statement on educational goals'
    ],
    steps: [
      'Gather your financial aid summary from your campus portal.',
      'Complete the eligibility self-attestation form.',
      'Receive disbursement decision within 3 weeks of closing.'
    ],
    officialUrl: 'https://studentaid.gov/'
  },
  {
    id: 'stem-research-fellowship',
    title: 'Applied Research & Innovation Stipend',
    provider: 'Eduvia Academic Partner Network',
    category: 'scholarships',
    valueLabel: '$4,000 stipend',
    estimatedSavings: 4000,
    deadline: '2027-02-14',
    effort: 'Detailed',
    internationalEligible: true,
    instantClaim: false,
    needBased: false,
    degrees: ['undergraduate', 'graduate', 'phd'],
    enrollments: ['full-time'],
    minGpa: 3.2,
    tags: ['Research', 'Stipend', 'All Disciplines'],
    summary: 'Flexible research stipend supporting capstone builds, lab materials, data sets, or independent faculty-mentored studies.',
    requirements: [
      '1-page project proposal summary',
      'Faculty advisor email confirmation',
      'Updated student resume and transcript'
    ],
    steps: [
      'Align your project scope with a faculty advisor or mentor.',
      'Upload the 1-page proposal and rough budget breakdown.',
      'Track review milestones inside your Eduvia Tracker.'
    ],
    officialUrl: 'https://www.nsf.gov/'
  },
  {
    id: 'github-student-pack',
    title: 'Student Developer Pack & Cloud Credits',
    provider: 'GitHub Education & Partners',
    category: 'tech',
    valueLabel: '$1,200+ value',
    estimatedSavings: 1200,
    deadline: 'Rolling',
    effort: 'Quick',
    internationalEligible: true,
    instantClaim: true,
    needBased: false,
    degrees: ['undergraduate', 'graduate', 'phd', 'highschool'],
    enrollments: ['full-time', 'part-time'],
    minGpa: 0,
    tags: ['Free Tools', 'Cloud Credits', 'Instant'],
    summary: 'Free access to professional IDEs, cloud hosting credits, custom domain names, AI coding assistants, and learning platforms.',
    requirements: [
      'Verified .edu email or photo of valid student ID',
      'Active GitHub account'
    ],
    steps: [
      'Add and verify your academic email in account settings.',
      'Upload your student ID or enrollment proof if prompted.',
      'Activate partner offers like domains and cloud credits immediately.'
    ],
    officialUrl: 'https://education.github.com/pack'
  },
  {
    id: 'creative-suite-discount',
    title: 'Design & Productivity Suite (Student Plan)',
    provider: 'Campus Digital Commons',
    category: 'tech',
    valueLabel: '$420 / yr saved',
    estimatedSavings: 420,
    deadline: 'Rolling',
    effort: 'Quick',
    internationalEligible: true,
    instantClaim: true,
    needBased: false,
    degrees: ['undergraduate', 'graduate', 'phd', 'highschool'],
    enrollments: ['full-time', 'part-time'],
    minGpa: 0,
    tags: ['Design Tools', 'Instant', 'International OK'],
    summary: 'Up to 65% off creative editing, prototyping, and note-taking software including cloud storage for coursework.',
    requirements: [
      'Active academic email address',
      'Enrollment status check at checkout'
    ],
    steps: [
      'Select the student pricing plan on the provider portal.',
      'Verify with your university email address.',
      'Download apps on up to two personal devices.'
    ],
    officialUrl: 'https://www.notion.so/product/notion-for-education'
  },
  {
    id: 'laptop-device-subsidy',
    title: 'Hardware & Laptop Purchase Subsidy',
    provider: 'Digital Equity Campus Fund',
    category: 'tech',
    valueLabel: 'Up to $500 off',
    estimatedSavings: 500,
    deadline: '2027-01-20',
    effort: 'Quick',
    internationalEligible: true,
    instantClaim: false,
    needBased: true,
    degrees: ['undergraduate', 'graduate', 'phd'],
    enrollments: ['full-time', 'part-time'],
    minGpa: 0,
    tags: ['Hardware', 'Need-Based', 'Reimbursement'],
    summary: 'One-time voucher or reimbursement toward a laptop, tablet, or assistive tech essential for online exams and coursework.',
    requirements: [
      'Enrollment verification letter',
      'Brief statement of technology need',
      'Quote or receipt from approved vendor'
    ],
    steps: [
      'Request pre-approval before purchasing your device.',
      'Submit the vendor quote or receipt with your student ID.',
      'Receive voucher code or direct deposit within 10 business days.'
    ],
    officialUrl: 'https://www.fcc.gov/'
  },
  {
    id: 'metro-campus-pass',
    title: 'Unlimited Metro & Bus Semester Pass',
    provider: 'Regional Transit Authority',
    category: 'transit',
    valueLabel: '$360 / yr saved',
    estimatedSavings: 360,
    deadline: 'Rolling',
    effort: 'Quick',
    internationalEligible: true,
    instantClaim: true,
    needBased: false,
    degrees: ['undergraduate', 'graduate', 'phd', 'highschool'],
    enrollments: ['full-time', 'part-time'],
    minGpa: 0,
    tags: ['Transit', '50% Off', 'Instant'],
    summary: 'Heavily discounted unlimited rides on city buses, light rail, and metro lines linked directly to your student ID or mobile wallet.',
    requirements: [
      'Valid student ID card',
      'Active semester registration'
    ],
    steps: [
      'Link your student ID in the regional transit mobile app.',
      'Verify enrollment using your university single sign-on.',
      'Tap to ride immediately across all local zones.'
    ],
    officialUrl: 'https://www.transit.dot.gov/'
  },
  {
    id: 'intercity-rail-discount',
    title: 'Intercity Rail & Coach Student Discount',
    provider: 'National Rail Youth Program',
    category: 'transit',
    valueLabel: '25% off fares',
    estimatedSavings: 240,
    deadline: 'Rolling',
    effort: 'Quick',
    internationalEligible: true,
    instantClaim: true,
    needBased: false,
    degrees: ['undergraduate', 'graduate', 'phd'],
    enrollments: ['full-time', 'part-time'],
    minGpa: 0,
    tags: ['Travel', 'Weekend Trips', 'Instant'],
    summary: 'Year-round savings on regional trains and intercity buses for holiday travel, internships, and campus visits.',
    requirements: [
      'Student status verification (ages 17–26 or enrolled ID)'
    ],
    steps: [
      'Create a free traveler profile with your student email.',
      'Apply the student discount code automatically at booking.'
    ],
    officialUrl: 'https://www.amtrak.com/'
  },
  {
    id: 'campus-bikeshare-credit',
    title: 'Micro-Mobility & Bike-Share Credit',
    provider: 'Green Commute Coalition',
    category: 'transit',
    valueLabel: '$120 credit',
    estimatedSavings: 120,
    deadline: '2027-02-01',
    effort: 'Quick',
    internationalEligible: true,
    instantClaim: true,
    needBased: false,
    degrees: ['undergraduate', 'graduate', 'phd'],
    enrollments: ['full-time', 'part-time'],
    minGpa: 0,
    tags: ['Eco-Friendly', 'Bike Share', 'Instant'],
    summary: 'Annual membership discount plus monthly ride credits for e-bikes and docked bikes around campus neighborhoods.',
    requirements: [
      'Verified .edu email address'
    ],
    steps: [
      'Open the bike-share app and tap University Membership.',
      'Enter your academic email to unlock instant ride credits.'
    ],
    officialUrl: 'https://www.transportation.gov/'
  },
  {
    id: 'meal-assistance-stipend',
    title: 'Campus Meal & Grocery Assistance Program',
    provider: 'Student Basic Needs Office',
    category: 'housing',
    valueLabel: '$900 / yr',
    estimatedSavings: 900,
    deadline: 'Rolling',
    effort: 'Quick',
    internationalEligible: true,
    instantClaim: false,
    needBased: true,
    degrees: ['undergraduate', 'graduate', 'phd'],
    enrollments: ['full-time', 'part-time'],
    minGpa: 0,
    tags: ['Food Support', 'Confidential', 'Flexible'],
    summary: 'Monthly grocery vouchers and swipes valid at campus dining halls and partner neighborhood markets with confidential review.',
    requirements: [
      'Active enrollment in at least 6 credits',
      'Simple self-reported monthly budget form'
    ],
    steps: [
      'Submit the short confidential basic-needs request.',
      'Pick up your pantry/dining card or activate digital vouchers.',
      'Renew automatically each semester while enrolled.'
    ],
    officialUrl: 'https://www.fns.usda.gov/snap/students'
  },
  {
    id: 'off-campus-rent-relief',
    title: 'Off-Campus Housing & Utility Micro-Grant',
    provider: 'Community Student Stability Fund',
    category: 'housing',
    valueLabel: '$1,100 grant',
    estimatedSavings: 1100,
    deadline: '2027-01-22',
    effort: 'Medium',
    internationalEligible: false,
    instantClaim: false,
    needBased: true,
    degrees: ['undergraduate', 'graduate'],
    enrollments: ['full-time'],
    minGpa: 0,
    tags: ['Rent Relief', 'Utilities', 'Need-Based'],
    summary: 'One-time emergency or semester support to cover security deposits, winter heating bills, or temporary rent shortfalls.',
    requirements: [
      'Copy of current lease or utility bill',
      'Financial aid summary or brief hardship note',
      'Enrollment verification letter'
    ],
    steps: [
      'Upload your lease or latest utility invoice.',
      'Complete the 5-minute financial context form.',
      'Funds are paid directly to your student account or landlord.'
    ],
    officialUrl: 'https://www.hud.gov/'
  },
  {
    id: 'teletherapy-wellness-plan',
    title: 'Free Mental Health & Teletherapy Sessions',
    provider: 'Campus Care Alliance',
    category: 'health',
    valueLabel: '$750 / yr value',
    estimatedSavings: 750,
    deadline: 'Rolling',
    effort: 'Quick',
    internationalEligible: true,
    instantClaim: true,
    needBased: false,
    degrees: ['undergraduate', 'graduate', 'phd'],
    enrollments: ['full-time', 'part-time'],
    minGpa: 0,
    tags: ['24/7 Support', 'No Copay', 'Confidential'],
    summary: 'Twelve zero-copay video or chat therapy sessions per academic year plus 24/7 crisis support and guided stress workshops.',
    requirements: [
      'University single sign-on or student ID number'
    ],
    steps: [
      'Log in with your campus credentials on the wellness portal.',
      'Choose a counselor by specialty, language, or time zone.',
      'Book your first session at no cost.'
    ],
    officialUrl: 'https://www.samhsa.gov/'
  },
  {
    id: 'dental-vision-subsidy',
    title: 'Student Dental & Vision Coverage Voucher',
    provider: 'Health Access Student Network',
    category: 'health',
    valueLabel: '$380 / yr saved',
    estimatedSavings: 380,
    deadline: '2027-02-10',
    effort: 'Quick',
    internationalEligible: true,
    instantClaim: false,
    needBased: false,
    degrees: ['undergraduate', 'graduate', 'phd'],
    enrollments: ['full-time'],
    minGpa: 0,
    tags: ['Vision', 'Dental', 'International OK'],
    summary: 'Covers annual eye exams, prescription lenses allowance, and two preventative dental cleanings at partner clinics.',
    requirements: [
      'Proof of current enrollment',
      'Basic student health registration'
    ],
    steps: [
      'Select an in-network clinic near campus.',
      'Submit your coverage voucher code during scheduling.'
    ],
    officialUrl: 'https://www.healthcare.gov/'
  },
  {
    id: 'cert-exam-voucher',
    title: 'Industry Certification Exam Voucher',
    provider: 'FutureSkills Career Foundation',
    category: 'career',
    valueLabel: '$300 voucher',
    estimatedSavings: 300,
    deadline: '2027-01-30',
    effort: 'Quick',
    internationalEligible: true,
    instantClaim: false,
    needBased: false,
    degrees: ['undergraduate', 'graduate', 'phd'],
    enrollments: ['full-time', 'part-time'],
    minGpa: 0,
    tags: ['Cloud / AI', 'Career', 'Exam Fee'],
    summary: 'Covers up to 100% of exam registration fees for recognized cloud, cybersecurity, data analytics, or project management credentials.',
    requirements: [
      'Valid student ID verification',
      'Completion of free prep module or practice test'
    ],
    steps: [
      'Pick your target certification track.',
      'Complete the short readiness quiz to unlock your code.',
      'Schedule your proctored exam online or at a testing center.'
    ],
    officialUrl: 'https://www.coursera.org/'
  },
  {
    id: 'conference-travel-grant',
    title: 'Conference & Hackathon Travel Grant',
    provider: 'Global Student Exchange Fund',
    category: 'career',
    valueLabel: '$650 travel aid',
    estimatedSavings: 650,
    deadline: '2027-02-20',
    effort: 'Medium',
    internationalEligible: true,
    instantClaim: false,
    needBased: false,
    degrees: ['undergraduate', 'graduate', 'phd'],
    enrollments: ['full-time'],
    minGpa: 2.8,
    tags: ['Travel', 'Networking', 'International OK'],
    summary: 'Reimburses event tickets, shared lodging, and economy transit for academic conferences, case competitions, and hackathons.',
    requirements: [
      'Event acceptance email or registration confirmation',
      'Updated 1-page resume',
      'Estimated travel cost breakdown'
    ],
    steps: [
      'Register or get accepted to your chosen student event.',
      'Submit your estimated budget at least 2 weeks before departure.',
      'Upload receipts after the event for rapid reimbursement.'
    ],
    officialUrl: 'https://www.ieee.org/'
  },
  {
    id: 'emergency-financial-aid',
    title: 'Rapid Emergency Financial Assistance Fund',
    provider: 'Student Care & Relief Office',
    category: 'housing',
    valueLabel: 'Up to $1,500',
    estimatedSavings: 1500,
    deadline: 'Rolling',
    effort: 'Quick',
    internationalEligible: true,
    instantClaim: false,
    needBased: true,
    degrees: ['undergraduate', 'graduate', 'phd'],
    enrollments: ['full-time', 'part-time'],
    minGpa: 0,
    tags: ['Financial Assistance', 'Emergency Aid', 'Confidential'],
    summary: 'Non-repayable emergency grant for unexpected medical bills, essential travel, urgent housing costs, or sudden income loss.',
    requirements: [
      'Brief description of the financial situation',
      'Active enrollment verification',
      'Supporting invoice or receipt if available'
    ],
    steps: [
      'Submit the confidential 5-minute relief request form.',
      'A student care advisor reviews priority requests within 48 hours.',
      'Approved funds are sent directly to your bank or student account.'
    ],
    officialUrl: 'https://studentaid.gov/'
  },
  {
    id: 'academic-tutoring-support',
    title: 'Free 1-on-1 Tutoring & Writing Center Support',
    provider: 'Eduvia Learning Commons',
    category: 'career',
    valueLabel: '$600 / yr value',
    estimatedSavings: 600,
    deadline: 'Rolling',
    effort: 'Quick',
    internationalEligible: true,
    instantClaim: true,
    needBased: false,
    degrees: ['undergraduate', 'graduate', 'phd', 'highschool'],
    enrollments: ['full-time', 'part-time'],
    minGpa: 0,
    tags: ['Educational Support', 'Tutoring', 'Instant'],
    summary: 'Book unlimited drop-in coaching for math, coding, academic writing, exam prep, and research citations with certified peer mentors.',
    requirements: [
      'Active student email or campus single sign-on'
    ],
    steps: [
      'Choose your subject and preferred session format (online or in-person).',
      'Reserve a 30- or 60-minute coaching slot.',
      'Upload draft notes or problem sets ahead of your session.'
    ],
    officialUrl: 'https://www.khanacademy.org/'
  },
  {
    id: 'textbook-library-grant',
    title: 'Textbook, Lab Fee & Study Materials Grant',
    provider: 'Open Learning Student Fund',
    category: 'scholarships',
    valueLabel: '$450 / term',
    estimatedSavings: 450,
    deadline: '2027-01-28',
    effort: 'Quick',
    internationalEligible: true,
    instantClaim: false,
    needBased: true,
    degrees: ['undergraduate', 'graduate', 'highschool'],
    enrollments: ['full-time', 'part-time'],
    minGpa: 0,
    tags: ['Educational Support', 'Books & Labs', 'Need-Based'],
    summary: 'Helps cover required course textbooks, digital access codes, lab manuals, and specialized calculators each semester.',
    requirements: [
      'Course syllabus or bookstore booklist',
      'Enrollment confirmation for current term'
    ],
    steps: [
      'List your required textbooks and estimated costs.',
      'Submit the short semester materials form.',
      'Use your bookstore voucher or direct reimbursement immediately.'
    ],
    officialUrl: 'https://openstax.org/'
  }
];

window.EDUVIA_PILLARS = [
  {
    id: 'scholarships',
    title: 'Scholarships',
    accent: 'indigo',
    filterCategory: 'scholarships',
    description: 'Merit-based awards, renewable tuition scholarships, first-generation grants, and faculty-mentored research stipends.',
    highlights: [
      'Merit & need-based awards up to $4,000',
      'Textbook, lab fee & study material grants',
      'International-student-eligible opportunities'
    ],
    ctaLabel: 'Browse Scholarships'
  },
  {
    id: 'financial-assistance',
    title: 'Financial Assistance',
    accent: 'emerald',
    filterCategory: 'housing',
    description: 'Direct financial relief for living expenses including emergency grants, meal & grocery vouchers, and rent or utility support.',
    highlights: [
      'Rapid emergency funds up to $1,500',
      'Off-campus rent & utility micro-grants',
      'Confidential campus meal & grocery aid'
    ],
    ctaLabel: 'Explore Financial Aid'
  },
  {
    id: 'educational-support',
    title: 'Educational Support',
    accent: 'sky',
    filterCategory: 'career',
    description: 'Academic resources that help you succeed in class and beyond—from free tutoring and writing help to exam vouchers and travel grants.',
    highlights: [
      'Free 1-on-1 peer tutoring & writing coaching',
      'Certification exam & conference travel grants',
      'Student software packs & cloud credits'
    ],
    ctaLabel: 'View Support Programs'
  }
];

window.EDUVIA_QUIZ = [
  {
    q: 'Which credential unlocks instant approval for most software packs and campus transit discounts?',
    options: [
      'A personal social media profile',
      'Your verified .edu academic email address',
      'A paid credit card statement',
      'A graduation diploma'
    ],
    answer: 1,
    fact: 'Most developer packs, productivity suites, and transit portals verify active student status instantly via your .edu email domain.'
  },
  {
    q: 'Can you combine ("stack") multiple student benefits like a meal subsidy, transit pass, and cloud credits at the same time?',
    options: [
      'No — students may only claim one benefit per year',
      'Only if you are a doctoral student',
      'Yes — most non-conflicting benefits can be stacked together',
      'Only during summer break'
    ],
    answer: 2,
    fact: 'Stacking is one of the best ways to maximize savings: transit passes, software tools, tutoring, and scholarships rarely conflict with one another.'
  },
  {
    q: 'Which document is most commonly requested to verify your current semester enrollment for scholarships and housing grants?',
    options: [
      'Enrollment Verification Letter from the registrar',
      'Library overdue notice',
      'Cafeteria receipt',
      'Gym locker key'
    ],
    answer: 0,
    fact: 'Keeping a PDF copy of your Enrollment Verification Letter (under 2 MB) in your Document Vault speeds up nearly every scholarship and aid application.'
  },
  {
    q: 'Are international students eligible for any student benefits on Eduvia?',
    options: [
      'No, international students are excluded from all benefits',
      'Yes — many scholarships, tech packs, transit, and wellness programs accept visa holders',
      'Only for bike-share discounts',
      'Only after completing 4 years'
    ],
    answer: 1,
    fact: 'Use the "International Eligible" quick filter on the Student Benefits page to immediately highlight programs open to F-1, J-1, and other visa holders.'
  },
  {
    q: 'When should you submit applications for rolling-review grants and emergency aid?',
    options: [
      'After the deadline has passed',
      'As early as possible before funds are allocated',
      'Only on the final night at 11:59 PM',
      'They do not accept applications'
    ],
    answer: 1,
    fact: 'Rolling grants are often reviewed in the order received, so applying early with prepared documents improves your chances significantly.'
  },
  {
    q: 'Do you usually need to repay emergency financial assistance grants provided by student care funds?',
    options: [
      'Yes, with high monthly interest',
      'Only after 30 days',
      'No — approved emergency grants are typically non-repayable',
      'You must pay double next semester'
    ],
    answer: 2,
    fact: 'Unlike student loans, most campus emergency micro-grants are non-repayable funds designed to help you stay enrolled during unexpected hardships.'
  },
  {
    q: 'What is the smartest first step before filling out a scholarship application form?',
    options: [
      'Guess your GPA and submit quickly',
      'Review the eligibility criteria and gather required documents first',
      'Leave the personal statement blank',
      'Wait until the application portal closes'
    ],
    answer: 1,
    fact: 'Checking eligibility first and keeping your transcript, enrollment letter, and ID ready saves time and prevents incomplete submissions.'
  },
  {
    q: 'Which campus resource helps students improve essays, coding skills, and exam preparation for free?',
    options: [
      'Campus Tutoring & Writing Center',
      'Paid private exam agencies only',
      'Parking enforcement office',
      'Bookstore gift shop'
    ],
    answer: 0,
    fact: 'Free 1-on-1 peer tutoring and writing coaching can boost both your grades and scholarship essay quality at zero cost.'
  }
];
