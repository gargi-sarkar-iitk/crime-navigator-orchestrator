let data = [
  // Reconnaissance
  {
    title: "Reconnaissance",
    desc: "Criminal is trying to gather the information they can use to plan future operations.",
    techniques: [
      {
        title:
          "Gathering victim's Identity Information using Search engines/Social Media/Open websites",
        id: "CN0101",
        subtechniques: [
          {
            title: "Crowdsourcing: Social Media Search about the victim",
            id: "001",
          },
          {
            title:
              "Use Search engines to collect information about the victim (if victim is some Famous Personality)",
            id: "002",
          },
          {
            title: "Gathering Information from victim-owned Websites",
            id: "003",
          },
        ],
      },
      {
        title: "Phishing for Information (Using Social Engineering Techniques)",
        id: "CN0102",
        subtechniques: [
          {
            title: "Voice call with Identity Theft to get information",
            id: "001",
          },
          {
            title: "Voice call with Duping voice to gain information",
            id: "002",
          },
          {
            title: "SMS/email with impersonation to gain information",
            id: "003",
          },
        ],
      },
      {
        title:
          "Gathering victim's Technical information (fingerprint etc.) from Public Databases",
        id: "CN0103",
        subtechniques: [
          {
            title: "Scamming from Stamps and Registration Department's portal",
            id: "001",
          },
          {
            title:
              "WHOIS data for information about victims (domain, contact information, and DNS nameservers)",
            id: "002",
          },
          {
            title:
              "Query public digital certificate data for information such as organization name and location where the victim works",
            id: "003",
          },
          {
            title: "Search Public Scan Databases for Information ",
            id: "004",
          },
          {
            title:
              "Bribing someone Insider of a Company (Registry offices) and getting related information ",
            id: "005",
          },
        ],
      },
      {
        title:
          "Gathering Information by joining any related Telegram group or Dark web forum",
        id: "CN0104",
      },
      {
        title: "Buying sensitive information from Dark web /other means",
        id: "CN0105",
        subtechniques: [
          {
            title: "Buy breached data from Dark web",
            id: "001",
          },
          {
            title: "Buy sensitive data from Telegram",
            id: "002",
          },
        ],
      },
      {
        title: "Collecting Information by Corrupting Insider/Outsider",
        id: "CN0106",
        subtechniques: [
          {
            title:
              "Bribing someone insider of a company and getting related information",
            id: "001",
          },
          {
            title: "Corrupting relative people to gain information",
            id: "002",
          },
          {
            title:
              "Collecting critical information from the phone/laptop repair shops",
            id: "003",
          },
        ],
      },
      {
        title: "Gathering Information from the Dump (Dumpster Diving)",
        id: "CN0107",
        subtechniques: [
          {
            title: "Gather information from old mobile/devices",
            id: "001",
          },
          {
            title:
              "Gather information from dumped printed paper related to financial transactions",
            id: "002",
          },
          {
            title:
              "Use of dumped materials such as boarding passes, envelope packages, etc.",
            id: "003",
          },
        ],
      },
      {
        title:
          "Gathering information about credit/debit cards by approaching physically",
        id: "CN0108",
        subtechniques: [
          {
            title:
              "Gather information about credit/debit card using fake card reader",
            id: "001",
          },
          {
            title:
              "Clicking picture of credit card for international transactions",
            id: "002",
          },
          {
            title: "Shoulder Surfing",
            id: "003",
          },
        ],
      },
      {
        title: "Collecting information from Databases of jobseekers",
        id: "CN0109",
      },
      {
        title: "Victims share information publicly",
        id: "CN0110",
        subtechniques: [
          {
            title: "Sharing phone numbers at malls to win discount coupons",
            id: "001",
          },
          {
            title:
              "Sharing phone numbers/PII to 'friends' they just made on Social Media",
            id: "002",
          },
        ],
      },
    ],
  },
  //Resource Development
  {
    title: "Resource Development",
    desc: "Criminal is trying to establish Resources they can use to support operations",
    techniques: [
      {
        title: "Arranging Mules",
        id: "CN0201",
        subtechniques: [
          {
            title:
              "Phishing emails for jobs and paying salary to arrange mules",
            id: "001",
          },
          {
            title: "Hiring legitimate mules from the Dark web",
            id: "002",
          },
          {
            title: "In person, threatening someone to be a mule",
            id: "003",
          },
          {
            title: "Exploiting the greed of someone to make a mule",
            id: "004",
          },
        ],
      },
      {
        title: "SIM Swapping ",
        id: "CN0202",
        subtechniques: [
          {
            title:
              "Answer security questions correctly, impersonate, and convince the mobile carrier to reassign the phone number to a new SIM card",
            id: "001",
          },
          {
            title:
              "Convincing a telecom provider agent to click a phishing link; granting the hacker remote access into the telecom agent's computer",
            id: "002",
          },
          {
            title:
              "Bribing a telecom representative for transferring phone numbers between SIM Cards ",
            id: "003",
          },
          {
            title:
              "With the help of fingerprint cloning and gathering Adhaar Details",
            id: "004",
          },
        ],
      },
      {
        title: "Morphing",
        id: "CN0203",
        subtechniques: [
          {
            title:
              "Using apps such as Reface Face SwapFace Morph etc. to morph a picture",
            id: "001",
          },
        ],
      },
      {
        title: "Buying Resources",
        id: "CN0204",
        subtechniques: [
          {
            title: "Buying fake sim cards",
            id: "001",
          },
          {
            title: "Buy or rent Botnets",
            id: "002",
          },
          {
            title: "Buy Ransomware/Malware from Darknet",
            id: "003",
          },
          {
            title: "Buy VPN",
            id: "004",
          },
          {
            title:
              "Rent Virtual Private Servers (VPSs) (to make it difficult to physically tie back operations to them)",
            id: "005",
          },
          {
            title: "Purchasing domain name or gaining it for free",
            id: "006",
          },
          {
            title:
              "Creation/Buying of new mobile application script (mostly buy Chinese scammers)",
            id: "007",
          },
          {
            title:
              "Buying PhaaS (Phishing as a Service) such as phishing kits, Neosploit ",
            id: "008",
          },
          {
            title: "Buying SaaS (Software as a Service) ",
            id: "009",
          },
          {
            title: "Purchase fingerprint copying equipment ",
            id: "009",
          },
        ],
      },
      {
        title: "Making fake profiles on social networking sites",
        id: "CN0205",
        subtechniques: [
          {
            title: "Making fake profiles on OLX/Quikr",
            id: "001",
          },
          {
            title:
              "Making of fake Matrimonial Profile (Creating attractive phoney accounts of eligible bachelors)",
            id: "002",
          },
          {
            title:
              "Impersonate high-profiled persons to gain attention in Social Media such as Facebook and Instagram",
            id: "003",
          },
          {
            title: "Creating mail IDs that resemble popular brands",
            id: "004",
          },
          {
            title: "Making fake profiles and group in Telegram",
            id: "005",
          },
          {
            title: "Making fake profiles and group in WhatsApp",
            id: "006",
          },
          {
            title:
              "Gather fake images from the site www.ThisPersonDoesNotExits and use it for Identity Theft",
            id: "007",
          },
          {
            title: "Making attractive profiles on LinkedIn to lure jobseekers",
            id: "008",
          },
          {
            title: "Making attractive profiles on Facebook or Instagram",
            id: "009",
          },
        ],
      },
      {
        title: "Gathering Resources with the help Document forgery",
        id: "CN0206",
        subtechniques: [
          {
            title: "Opening bank accounts using fake documents",
            id: "001",
          },
          {
            title: "Collecting fake SIM Card using SIM Swapping technique",
            id: "002",
          },
        ],
      },
      {
        title: "Plan to use VoIP",
        id: "CN0207",
      },
      {
        title: "Plan to use Spoofing ",
        id: "CN0208",
        subtechniques: [
          {
            title: "Spoofing of Mobile numbers",
            id: "001",
          },
          {
            title: "Spoofing of Emails",
            id: "002",
          },
          {
            title: "MAC address Spoofing",
            id: "003",
          },
          {
            title: "IP Spoofing",
            id: "004",
          },
        ],
      },
      {
        title: "Plan to use Bulk SMS",
        id: "CN0209",
      },
      {
        title: "Bribing stores and Collecting copies of Government IDs",
        id: "CN0210",
        subtechniques: [
          {
            title: "While victims are purchasing SIMs, xeroxing IDs",
            id: "001",
          },
          {
            title: "Taking xerox copies in xerox centres",
            id: "002",
          },
          {
            title: "Collecting document copies from private cybercafes",
            id: "003",
          },
        ],
      },
      {
        title:
          "Making of AI-based Gaming apps using Attention Seeking Algorithms ",
        id: "CN0211",
      },
      {
        title: "Use of AI tools to create Synthetic Media",
        id: "CN0212",
        subtechniques: [
          {
            title:
              "Plan to use tools such as OpenAI to generate realistic fake news",
            id: "001",
          },
          {
            title:
              "Plan to use Deepfake to replace a person in an existing image or video with someone else's likeness",
            id: "002",
          },
          {
            title:
              "Plan to use tools to imitate another person's voice using a brief voice sample",
            id: "003",
          },
        ],
      },
      {
        title: "Integrate with Payment Gateways to the website",
        id: "CN0213",
      },
      {
        title: "Creating networks of fake personas and websites online",
        id: "CN0214",
      },
      {
        title: "Setting up Shell Companies",
        id: "CN0215",
      },
      {
        title: "Learning relevant crime techniques online",
        id: "CN0216",
        subtechniques: [
          {
            title:
              "Using online forums and chat rooms to exchange tips, tricks, and tools and learn from the experiences of others",
            id: "001",
          },
          {
            title:
              "Using Blogs and Social media to learn about new types of criminal activity, such as the latest hacking techniques",
            id: "002",
          },
          {
            title: "Learning from online tutorials and courses",
            id: "003",
          },
        ],
      },
      {
        title:
          "Use of Social Media analytics tools to analyse Social Media Data",
        id: "CN0217",
      },
      {
        title: "Researching the current socio-economic scenario in the country",
        id: "CN0218",
        subtechniques: [
          {
            title: "Researching about Demonetization Period schedule",
            id: "001",
          },
          {
            title:
              "Researching about demand and supply gap in the time of crisis and taking advantages of it",
            id: "002",
          },
          {
            title: "Finding Information Gaps among the public to exploit",
            id: "003",
          },
        ],
      },
      {
        title: "Monitoring target for a better grasp",
        id: "CN0219",
        subtechniques: [
          {
            title:
              "Monitoring activities of the victim in social networking sites",
            id: "001",
          },
          {
            title:
              "Gaining more information about the victim using befriending with internal and external entities",
            id: "002",
          },
          {
            title: "In person monitoring victim's activity",
            id: "003",
          },
        ],
      },
      {
        title: "Cybersquatting",
        id: "CN0220",
        subtechniques: [
          {
            title:
              "Voice squatting: Registering a fake third-party application/webpage with a voice keyword similar to an authentic application",
            id: "001",
          },
          {
            title:
              "Typosquatting: registering domain names that are misspelt or typographically similar to popular brands or businesses ",
            id: "002",
          },
          {
            title:
              "App squatting: creating a mobile app similar in name, design, or functionality to an existing popular app ",
            id: "003",
          },
          {
            title:
              "Social media squatting: creating fake or unauthorized social media accounts using the name or brand of a popular business or individual ",
            id: "004",
          },
        ],
      },
      {
        title: "Resource development for Drug Trafficking ",
        id: "CN0221",
        subtechniques: [
          {
            title:
              "Transporting or illegally importing unlawful controlled substances (drugs)",
            id: "001",
          },
          {
            title: "Making Crypto wallets do transactions",
            id: "002",
          },
        ],
      },
      {
        title: "Plan to use toll-free number",
        id: "CN0218",
      },
    ],
  },
  // Initial Contact
  {
    title: "Initial Contact",
    desc: "Criminals attempt to connect with the victim or victim object for the first time during this phase.",
    techniques: [
      {
        title:
          "Phishing (Vishing) for Initiation (Using Social Engineering Techniques)",
        id: "CN0301",
        subtechniques: [
          {
            title: "Voice call with Identity Theft to get Credential/OTP",
            id: "001",
          },
          {
            title:
              "Voice call with Identity Theft to trigger Call Forwarding option ('401' followed by a 10-digit mobile number)",
            id: "002",
          },
          {
            title:
              "Voice call with Identity Theft to manipulate user install Remote Access Tool to get or screen sharing app/app",
            id: "003",
          },
          {
            title:
              "Voice call with Identity Theft to manipulate user visit fake websites",
            id: "004",
          },
          {
            title:
              "Voice call with Identity Theft to manipulate user install malicious/fake app (Spyware app, SMS forwarding app)",
            id: "005",
          },
          {
            title:
              "Voice call with Duping to get Credential/ to visit fake websites/ Install apps/other",
            id: "006",
          },
          {
            title:
              "Voice call offering a great price or mentioning a personal hardship or emergency AND asking for payment using gift cards",
            id: "007",
          },
          {
            title:
              "Cat and Mouse Race: Carrying out transactions that fail and calling the user by impersonating a bank employee to gain trust and later OTP",
            id: "008",
          },
          {
            title:
              "Voice call with identity theft to offer business opportunities to businessman",
            id: "009",
          },
        ],
      },
      {
        title:
          "Phishing (Smishing & Email) Using Social Engineering Techniques)",
        id: "CN0302",
        subtechniques: [
          {
            title:
              "SMS/email with impersonation and a malicious attachment/link",
            id: "001",
          },
          {
            title: "SMS/email with Spoofed Mobile Number/Email ID",
            id: "002",
          },
          {
            title:
              "SMS to the connections in Social Media Accounts embedded with malware",
            id: "003",
          },
        ],
      },
      {
        title: "Fake Websites/Web application Hosting ",
        id: "CN0303",
        subtechniques: [
          {
            title: "Hosting websites for Fake Services",
            id: "001",
          },
          {
            title: "Hosting websites for Fake goods ",
            id: "002",
          },
          {
            title: "Hosting websites for Fake customer care services",
            id: "003",
          },
          {
            title: "Hosting websites for fake Jobs",
            id: "004",
          },
          {
            title: "Hosting websites using Typosquatting",
            id: "005",
          },
          {
            title:
              "Offering franchises through fake websites of well-known brands and popular government schemes",
            id: "006",
          },
          {
            title:
              "Spoofing (or sometimes cloning) a legitimate website and hosting it",
            id: "007",
          },
          {
            title:
              "Hosting fake immigration/visa services websites and offering jobs to avail them",
            id: "008",
          },
          {
            title:
              "Hosting of fake gaming (or gambling) websites such as Snooker, Casino, Cricket, Poker, and Teen Patti to place bets.",
            id: "009",
          },
        ],
      },
      {
        title: "Hosting Online Commercials/ads.",
        id: "CN0304",
        subtechniques: [
          {
            title:
              "OLX Fraud (Victim is the Initiator): Fraudsters connect with the victim as a buyer in response to the victim's ad. for selling a product",
            id: "001",
          },
          {
            title:
              "OLX Fraud (Criminal is the Initiator): Using OLX, Quikr etc. as platform Fraudsters post the vehicles and mobiles etc. for a lower price",
            id: "002",
          },
          {
            title: "Hosting Online game Commercials/ads.",
            id: "003",
          },
          {
            title: "Hosting Fraud attractive Commercials/ads. on Social Media",
            id: "004",
          },
          {
            title: "Use of Hot Keywords and launch fake advertisements",
            id: "005",
          },
        ],
      },
      {
        title: "Intial contacts for QRishing",
        id: "CN0305",
        subtechniques: [
          {
            title: "Advertising for services/products with infected QR code ",
            id: "001",
          },
          {
            title:
              "Sending a QR code attached in an SMS /mail as a type of Phishing ",
            id: "002",
          },
          {
            title: "Tampering with QR code in-person",
            id: "003",
          },
        ],
      },

      {
        title:
          "Befriending someone over social media/Matrimonial app/Dating app & messaging over",
        id: "CN0306",
        subtechniques: [
          {
            title:
              "Befriending in dating app and started fattening the Pig for Pig Butchering ",
            id: "001",
          },
          {
            title:
              "Befriending in Instagram and started communicating/fattening",
            id: "002",
          },
          {
            title:
              "Befriending with someone in Matrimonial app and start communicating/fattening",
            id: "003",
          },
          {
            title:
              "Befriending with someone over social media for Online Grooming",
            id: "004",
          },
        ],
      },
      {
        title: "Use of Search engine Optimization technique (SEO)",
        id: "CN0307",
        subtechniques: [
          {
            title: "Use SEO for hosting fake customer care number",
            id: "001",
          },
          {
            title: "Use of SEO to divert Users to malicious sites",
            id: "002",
          },
        ],
      },
      {
        title:
          "Offering payment or Aadhaar authentication facility using AEPS enabled Micro ATM/POS",
        id: "CN0308",
      },

      {
        title: "Malvertizing",
        id: "CN0309",
        subtechniques: [
          {
            title:
              "Posting malware-embedded advertisement links on reputed sites",
            id: "001",
          },
          {
            title:
              "Fault in voice user interpretation leads users to a bogus application that steals sensitive information from the user and instals more malicious software.",
            id: "002",
          },
        ],
      },
      {
        title:
          "Task fraud: Offer jobs or tasks but needs advance payment to get the profit",
        id: "CN0310",
        subtechniques: [
          {
            title:
              "Mystery shopping scams: Victims are hired to pose as customers and evaluate a particular store or service.",
            id: "001",
          },
          {
            title:
              "Scammers offer to pay social media influencers to promote their products or services",
            id: "002",
          },
          {
            title:
              "Job for increasing Youtube visibility: like Youtube videos, share the screenshot in telegram, and get paid. ",
            id: "003",
          },
        ],
      },
      {
        title:
          "USB drop Attack (Intentionally leaving an infected USB in a public place)",
        id: "CN0311",
        subtechniques: [
          {
            title: "Embedding Malicious code",
            id: "001",
          },
          {
            title: "Social engineering leading to phishing site",
            id: "002",
          },
          {
            title: "HID (Human Interface Device) spoofing",
            id: "003",
          },
        ],
      },
      {
        title: "Spinning Wheel fraud with social engineering",
        id: "CN0312",
        subtechniques: [
          {
            title:
              "Circulation of spinning wheel through WhatsApp groups/Social Media group",
            id: "001",
          },
          {
            title: "Hosting Fake Add of Spinning Wheel in legitimate webpages",
            id: "002",
          },
        ],
      },
      {
        title: "Card skimming at ATM & POS",
        id: "CN0313",
        subtechniques: [
          {
            title: "Implementing Card-Reader Overlays",
            id: "001",
          },
          {
            title: "Implementing Hidden Cameras",
            id: "002",
          },
          {
            title: "Implementing PIN-Capture Overlays",
            id: "003",
          },
          {
            title: "Implementing Fake ATM Faceplates",
            id: "004",
          },
        ],
      },
      {
        title: "Bypassing device lock screen the lock screen",
        id: "CN0314",
        subtechniques: [
          {
            title: "Biometric spoofing",
            id: "001",
          },
          {
            title: "Brute-force",
            id: "002",
          },
          {
            title: "Guess the password",
            id: "003",
          },
          {
            title: "Try to find the sign on the screen to pattern match",
            id: "004",
          },
        ],
      },
      {
        title: "In-Person Initial Contacts",
        id: "CN0315",
        subtechniques: [
          {
            title:
              "Stand at ATM galleries to feign assistance to vulnerable users, and later Card Swapping",
            id: "001",
          },
          {
            title:
              "Stealing NFC enabled credit cards to a later abstraction of money",
            id: "002",
          },
          {
            title: "Installing Card Trapper in the ATM Machine to Trap Cards",
            id: "003",
          },
          {
            title:
              "Installing remote access tool in a PC in-person to conduct fraud in exams etc. later",
            id: "004",
          },
        ],
      },
      {
        title: "Initial Contact for Fraud in (Crypto) Investment Apps",
        id: "CN0316",
        subtechniques: [
          {
            title:
              "Ad. by pretending to fake “professional trader” offering services of investment and trading (in cryptocurrencies)",
            id: "001",
          },
          {
            title:
              "Hosting Imposter (crypto) exchange websites by 'typosquatting' of a single letter of a famous legitimate website",
            id: "002",
          },
          {
            title:
              "Hosting fake (Crypto) Invest/Exchange websites by sound squatting legitimate famous websites ",
            id: "003",
          },
          {
            title:
              "Befriending in social media and sending malicious links pretending to be from a well-known cryptocurrency exchange",
            id: "004",
          },
          {
            title:
              "Romance Scam involving Crypto: Opening attractive profile in dating app or matrimonial app, and starting romance to exploit later",
            id: "005",
          },
        ],
      },
      {
        title: "Sharing Malicious Google Drive folder",
        id: "CN0317",
      },
      {
        title: "Email Bombing",
        id: "CN0318",
        subtechniques: [
          {
            title: "Mass Mailing",
            id: "001",
          },
          {
            title: "List Linking",
            id: "002",
          },
          {
            title: "ZIP Bombing ",
            id: "003",
          },
        ],
      },
      {
        title: "User Installing fraud apps ",
        id: "CN0319",
        subtechniques: [
          {
            title: "User installing fake Instant loan app",
            id: "001",
          },
          {
            title:
              "User installing fake Investment app/ Crypto app for Investment with high returns",
            id: "002",
          },
          {
            title: "User installing gaming apps to get entertainment",
            id: "003",
          },
          {
            title: "User installing fake health app for health checkups",
            id: "004",
          },
          {
            title:
              "User installing fake Work _from home app to get easy money /high amount of money",
            id: "005",
          },
          {
            title:
              "Users installing apps to speed up mobile phones, which may allow remote access to the criminals",
            id: "006",
          },
          {
            title: "Online Gambling: Installing online gambling apps to play",
            id: "007",
          },
        ],
      },
      {
        title: "Use of Internet for Cyber Terrorism",
        id: "CN0320",
        subtechniques: [
          {
            title: "Making password-protected websites ",
            id: "001",
          },
          {
            title: "Making of restricted access Internet chat group ",
            id: "002",
          },
          {
            title: "Making social media pages/Magazine",
            id: "003",
          },
          {
            title:
              "Design and circulate online video games to promote terrorism",
            id: "004",
          },
        ],
      },
      {
        title: "Hosting Pages for Drug Trafficking ",
        id: "CN0321",
        subtechniques: [
          {
            title: "Hosting Websites in Dark web",
            id: "001",
          },
          {
            title: "Hosting some related Telegram Group ",
            id: "002",
          },
        ],
      },
      {
        title:
          "Targeting Research scholars: Reading research papers and contacting researchers for collaborations",
        id: "CN0322",
      },
      {
        title: "Juice Jacking",
        id: "CN0323",
        subtechniques: [
          {
            title:
              "Stealing personal data by installing malware through public charging point",
            id: "001",
          },
        ],
      },
    ],
  },
  // Detonation
  {
    title: "Detonation",
    desc: "Criminal is trying to execute the first phase of the Crime",
    techniques: [
      {
        title:
          "Stealing financial details/financial OTP for Unauthorized Transaction",
        id: "CN0401",
        subtechniques: [
          {
            title: "Stealing financial details/OTP via vishing ",
            id: "001",
          },
          {
            title:
              "Generating OTP after SIM Swap and therefore getting access to mobile banking apps",
            id: "002",
          },
          {
            title:
              "Stealing details/OTP for Unauthorized Transaction after getting access to victim's device",
            id: "003",
          },
          {
            title:
              "After Attempting a false transaction using victim's details or card calling victim to help them and stealing OTP/PIN",
            id: "004",
          },
          {
            title:
              "Messages requesting financial or administrative favours, and stealing financial details and OTP",
            id: "005",
          },
          {
            title:
              "Victims provide OTP for the financial transaction as well as financial details while filling out a form on fake websites",
            id: "005",
          },
        ],
      },
      {
        title: "Fake websites/app/ad. related fraud Execution",
        id: "CN0402",
        subtechniques: [
          {
            title: "Fake Services pre-booking with payment by the victim",
            id: "001",
          },
          {
            title:
              "OLX fraud: Fake goods pre-booking with payment by the victim",
            id: "002",
          },
          {
            title:
              "Victim visits fake websites and provides details/ accept cookies/ filling forms/provide OTPS",
            id: "003",
          },
          {
            title:
              "Victim visits similar-looking websites (sometimes cloned) and logs in",
            id: "004",
          },
          {
            title: "Victims pay registration fees on the fake websites",
            id: "005",
          },
          {
            title: "Victim uploads critical data to the fake websites",
            id: "006",
          },
          {
            title: "Victim links bank account to the fake app or sites",
            id: "007",
          },
          {
            title:
              "Victim visits fake investment websites/web app. and invests money",
            id: "008",
          },
          {
            title: "Victim visits fake loan websites/web app. and takes loan",
            id: "009",
          },
          {
            title:
              "The victim applies for an immigration/VISA through fake websites",
            id: "010",
          },
          {
            title:
              "Victims deposit money to purchase coins etc. to play games in fake websites",
            id: "011",
          },
        ],
      },
      {
        title: "Advance fee scam: Seller pays instead of buyer",
        id: "CN0403",
        subtechniques: [
          {
            title:
              "The criminal  claims that he can't initiate payment but can pay double in response to payment as 'army rules' work in that way",
            id: "001",
          },
          {
            title:
              "Criminals use the 'Request Money' option on UPI instead of transferring money and somehow trick the victim into sharing OTP",
            id: "002",
          },
          {
            title:
              "The criminal asks the victim to scan the QR code and pay and will return double in response, as the payment system works that way",
            id: "003",
          },
          {
            title: "Victim is paying upfront paymenT",
            id: "004",
          },
        ],
      },
      {
        title: "Malvertising: Execution of Commercials/ads. fraud",
        id: "CN0404",
        subtechniques: [
          {
            title:
              "'drive-by download' — installation of malware or adware on the computer of a user viewing the ad.",
            id: "001",
          },
          {
            title:
              "Forced redirect of the browser to a malicious site while viewing the ad.",
            id: "002",
          },
          {
            title:
              "Redirect the user to a malicious website very similar to a legitimate site, which is operated by the attack after clicking the ad.",
            id: "003",
          },
          {
            title:
              "After clicking the ad, execute code that installs malware or adware on the user's computer.",
            id: "004",
          },
          {
            title:
              "The user himself installs fraud apps after seeing attractive ads.",
            id: "005",
          },
        ],
      },
      {
        title: "Fingerprint cloning",
        id: "CN0405",
        subtechniques: [
          {
            title:
              "After gathering data from the technical/registration database ",
            id: "001",
          },
          {
            title:
              "After capturing the fingerprint while allowing users to pay using AEPS",
            id: "002",
          },
          {
            title:
              "After capturing the fingerprint while offering Aadhaar authentication using AEPS",
            id: "003",
          },
        ],
      },
      {
        title: "Customs Fraud",
        id: "CN0406",
        subtechniques: [
          {
            title: "Fake customs charges for foreign goods ",
            id: "001",
          },
        ],
      },
      {
        title: "QRishing Execution ",
        id: "CN0407",
        subtechniques: [
          {
            title:
              "The victim scans it, gets redirected to a malicious link, and drive-by download takes place. Thus the device got infected",
            id: "001",
          },
          {
            title:
              "Scanning QR diverts victim to the spoof of a legitimate site and makes him log in to get the credentials ",
            id: "002",
          },
          {
            title: "Victim making a payment in manipulated UPI/QR code",
            id: "003",
          },
        ],
      },
      {
        title: "WhatsApp Hijacking",
        id: "CN0408",
        subtechniques: [
          {
            title:
              "After triggering call forwarding option receiving OTP via call",
            id: "001",
          },
          {
            title: "After Sim Swapping Receiving OTP via SMS",
            id: "002",
          },
        ],
      },
      {
        title: "Pig Butchering/Exploitation of Romance",
        id: "CN0409",
        subtechniques: [
          {
            title: "Exploitation of romance and asking for financial favour",
            id: "001",
          },
          {
            title: "Exploitation of romance and capturing nude videos",
            id: "002",
          },
        ],
      },
      {
        title: "Execution of Card Skimming",
        id: "CN0410",
      },
      {
        title: "Fake Customer Care Fraud Execution",
        id: "CN0411",
        subtechniques: [
          {
            title:
              "Making customers install fraud apps to provide a solution to the complaint",
            id: "001",
          },
          {
            title:
              "User providing sensitive details in fake customer care site/call ",
            id: "002",
          },
          {
            title:
              "Stealing transactional OTP from customers in the name of providing solutions",
            id: "003",
          },
          {
            title:
              "Asking refundable nominal registration fee from customers in the name of providing solutions",
            id: "004",
          },
          {
            title:
              "Convincing users to pay in advance for the service on the fake websites",
            id: "005",
          },
        ],
      },

      {
        title: "Recording Videos and Morphing it",
        id: "CN0412",
        subtechniques: [
          {
            title:
              "Use of Deepfake Technology: Random video calling on social media to record video",
            id: "001",
          },
          {
            title:
              "Making victims engage in recording videos in the name of YouTube content/portfolio etc., and later morphing it ",
            id: "002",
          },
          {
            title:
              "Having regular conservation in social media over a video call, recording it and later morphing it",
            id: "003",
          },
        ],
      },
      {
        title: "Circulation of Fake News",
        id: "CN0413",
      },
      {
        title: "Botnet Making",
        id: "CN0414",
      },
      {
        title: "Drug Trafficking ",
        id: "CN0415",
      },
      {
        title: "Task fraud execution",
        id: "CN0416",
      },
      {
        title: "Cyberbullying ",
        id: "CN0417",
        subtechniques: [
          {
            title:
              "Posting hateful, derogatory messages on social media about someone",
            id: "001",
          },
          {
            title:
              "Texting unethical words (a form of bullying) to someone over social media",
            id: "002",
          },
          {
            title:
              "Posting mean, negative comments on another's social media account commenting on his clothes",
            id: "001",
          },
          {
            title: "Doxing Over Online Gaming",
            id: "001",
          },
        ],
      },
      {
        title: "Spinning Wheel fraud execution ",
        id: "CN0418",
      },
      {
        title: "Execution of GST fraud",
        id: "CN0419",
        subtechniques: [
          {
            title: "Manipulating the system and generating fake e-way bills",
            id: "001",
          },
          {
            title:
              "Using the name of Shell Firms to represent fake purchases and transactions to escape GST",
            id: "002",
          },
        ],
      },
      {
        title:
          "Circulation/Downloading/Capturing Pornographic/Child Pornographic videos",
        id: "CN0420",
        subtechniques: [
          {
            title:
              "Uploading or downloading any pornographic content on the Internet/from the Internet",
            id: "001",
          },
          {
            title: "Capturing videos though hidden camera (without permission)",
            id: "002",
          },
          {
            title:
              "Circulation of Obscene Child Porn/images in social media/ porn websites",
            id: "003",
          },
          {
            title:
              "Circulation of Obscene Porn/images in social media/ porn websites",
            id: "004",
          },
        ],
      },
      {
        title:
          "Execution schemes used in the frauds involving (Crypto) Investment",
        id: "CN0421",
        subtechniques: [
          {
            title:
              "Pump and Dump method: Artificial inflation in the price of a worthless asset in the fake crypto application",
            id: "001",
          },
          {
            title:
              "The Ponzi or pyramid scheme: Investors are lured into making an investment with unreasonably high returns that are initially sustained artificially by the money invested by subsequent investors",
            id: "002",
          },
          {
            title:
              "The Rug pull method: Launching Token in the form of Crypto Project ",
            id: "003",
          },
          {
            title:
              "The Airdrop Crypto Scam: victim go to the website in the token name and compromise wallet either by providing seed phrase or approving that they can spend the tokens",
            id: "004",
          },
          {
            title:
              "Artificial increase of amounts in the wallet of trading apps ",
            id: "005",
          },
        ],
      },
      {
        title: "In response to Phishing in Crypto",
        id: "CN0422",
        subtechniques: [
          {
            title:
              "Victim himself contact the trading professionally and sooner or later give access to the victim's crypto wallet or otherwise got socially engineered into compromising their account or assets",
            id: "001",
          },
          {
            title:
              "Victim makes a typo without his notice and visits the fake site and ends up providing credentials",
            id: "002",
          },
          {
            title:
              "Victim visits a fake website and ends up investing, or victims bring their funds into the platform",
            id: "003",
          },
        ],
      },
      {
        title: "Execution in Gambling apps",
        id: "CN0423",
        subtechniques: [
          {
            title:
              "Gnoming: Fraudsters create dozens, even hundreds, of accounts using fake credentials to tilt the balance",
            id: "001",
          },
          {
            title:
              "Chip dumping: Make multiple accounts join the same table to cheat the system",
            id: "002",
          },
          {
            title:
              "Carding: Fraudsters can use stolen card information to top up their account, which means using illegitimate money for real pocket wins",
            id: "003",
          },
        ],
      },
      {
        title: "Loan Fraud: Instant loan app with low interest",
        id: "CN0424",
        subtechniques: [
          {
            title:
              "After installment  extorting victims to pay a tremendous amount",
            id: "001",
          },
        ],
      },
      {
        title: "In-person execution of crime",
        id: "CN0425",
        subtechniques: [
          {
            title:
              "Physical, social engineering to tamper sensitive machine in an organization ",
            id: "001",
          },
          {
            title: "Unauthorized transaction using stolen NFC card",
            id: "002",
          },
          {
            title: "ATM exit shutter manipulation fraud",
            id: "003",
          },
        ],
      },
      {
        title:
          "Digital Piracy: Illegal copying/downloading/uploading digital content",
        id: "CN0427",
        subtechniques: [
          {
            title:
              "Illegal download of movies, music files using pirated sites",
            id: "001",
          },
          {
            title:
              "Illegal making of pirated sites and uploading copyright data/movies/etc.",
            id: "002",
          },
          {
            title: "Illegally copying and selling digital materials",
            id: "003",
          },
          {
            title: "Plagiarism",
            id: "004",
          },
        ],
      },
      {
        title: "Execution of Gift Card Fraud",
        id: "CN0428",
      },
      {
        title:
          "Accessing PC during the Exam time using RAT and solving the questions",
        id: "CN0429",
      },
      {
        title: "Trademark Infringement",
        id: "CN0430",
        subtechniques: [
          {
            title:
              "Cybersquatting: Using a domain name to profit from the goodwill or reputation of a trademark belonging to someone else",
            id: "001",
          },
          {
            title:
              "Trademark Dilution: Using a well-known trademark in a way that weakens its distinctiveness or harms its reputation. ",
            id: "002",
          },
          {
            title: "False Advertising using a trademark for profitable reason",
            id: "003",
          },
        ],
      },
      {
        title: "WI-FI phishing",
        id: "CN0431",
      },
      {
        title: "Counterfeiting Documents",
        id: "CN0432",
        subtechniques: [
          {
            title:
              "Counterfeiting Identity Document (Document Fraud leading to Identity fraud)",
            id: "001",
          },
          {
            title: "Counterfeiting of Currency, Stamps, Degrees etc.",
            id: "002",
          },
          {
            title: "Using Magic Pen and Cheque Fraud",
            id: "003",
          },
          {
            title:
              "Document fraud by bypassing official channels through fake websites and software",
            id: "004",
          },
        ],
      },
      {
        title: "Manipulation in Google Map",
        id: "CN0433",
        subtechniques: [
          {
            title:
              "Manipulation in the google traffic for Kidnapping fraud via ola/uber (google decides traffic by counting slow-moving phones)",
            id: "001",
          },
          {
            title: "Change of Google PIN location of a Service Store/Showroom",
            id: "002",
          },
        ],
      },
      {
        title: "Cases related to Sextortion/pornography/kidnapping",
        id: "CN0434",
        subtechniques: [
          {
            title:
              "Messages over in social network platform to give a job, and then sexual exploitation in-person",
            id: "001",
          },
        ],
      },
      {
        title: "Cases related to Social media",
        id: "CN0435",
        subtechniques: [
          {
            title: "Communal/Inciteful/Obscene content post over Social Media",
            id: "001",
          },
          {
            title:
              "Circulation of information and instruction for illegal acts in social media pages/group",
            id: "002",
          },
          {
            title:
              "Animal abuse Post: Posting content after abusing animal on social media",
            id: "003",
          },
        ],
      },
      {
        title: "Compromising a user by delivering exploit code to Browser",
        id: "CN0436",
        subtechniques: [
          {
            title:
              "Legitimate website compromising by injected some form of malicious code such as JavaScript, iFrames, and cross-site scripting (for example pegasus)",
            id: "001",
          },
        ],
      },
      {
        title: "Hijacking Social Media account",
        id: "CN0437",
        subtechniques: [
          {
            title:
              "Hijacking social media accounts after stealing credentials using stealer malware",
            id: "001",
          },
        ],
      },
    ],
  },
  // Persistence
  {
    title: "Persistence",
    desc: "Criminal is trying to maintain their foothold",
    techniques: [
      {
        title: "Cyber Extortion (Abuse, Morphing, and threatening behaviour!)",
        id: "CN0501",
      },
      {
        title: "Multi-Persona Impersonation",
        id: "CN0502",
      },
      {
        title: "Blackmailing ",
        id: "CN0503",
      },
      {
        title: "Sextortion",
        id: "CN0504",
      },
      {
        title: "Continuous Acts to attract and manipulate customers",
        id: "CN0505",
        subtechniques: [
          {
            title:
              "The victims are initially paid small amounts to prove the authenticity",
            id: "001",
          },
          {
            title:
              "Promises of high returns on investments with little risk by showing fake customer testimonials as proof",
            id: "002",
          },
          {
            title:
              "Featuring ads that use public figures or people with a lot of followers on social media to prove fake authenticity",
            id: "003",
          },
          {
            title: "Giving gifts for new customers to lure and manipulate",
            id: "004",
          },
          {
            title: "Attracting Investment Customers by giving Freebies ",
            id: "005",
          },
        ],
      },
      {
        title:
          "Artificial Inflation of the Profit in the web site/application interface",
        id: "CN0506",
      },
      {
        title:
          "Fraudsters claim themselves as defence employees to gain more attention ",
        id: "CN0507",
      },
      {
        title:
          "Continuous exploitation of victim's fear, trust, greed, love, curiosity, scarcity",
        id: "CN0508",
      },
      {
        title: "Document forgery for keeping persistence in the crime",
        id: "CN0509",
        subtechniques: [
          {
            title:
              "Sharing fake receipts of courier companies/ custom charges etc., to indicate that the product etc., has been shipped",
            id: "001",
          },
          {
            title:
              "Sending fake offer letters to the victim by document forgery",
            id: "002",
          },
          {
            title:
              "Criminals share fake Identity Cards as employees of the respective companies",
            id: "003",
          },
        ],
      },
      {
        title:
          "Sharing critical data with the victim to prove the Fake Legitimacy",
        id: "CN0510",
        subtechniques: [
          {
            title:
              "Criminal shares the victim's sensitive data (personal and financial information, for example) with the victim",
            id: "001",
          },
        ],
      },
      {
        title:
          "Criminal enables two-step verification to restrict legitimate user access",
        id: "CN0511",
      },
      {
        title: "Increase the credibility of fake documents",
        id: "CN0512",
      },
      {
        title: "Bogus support to flood fake news",
        id: "CN0513",
      },
      {
        title:
          "Exploitation of social media algorithms for better reachability of fake news/ads.",
        id: "CN0514",
      },
      {
        title: "No involvement in bargaining while purchasing",
        id: "CN0515",
      },
      {
        title:
          "Fraudsters deny about receiving payment and ask for payment again",
        id: "CN0516",
      },
      {
        title: "Utilization of virtual numbers to gain attention",
        id: "CN0517",
        subtechniques: [
          {
            title:
              "Utilization of virtual numbers to chat with girls, convincing that they are in another country",
            id: "001",
          },
          {
            title:
              "Utilization of virtual numbers by the fake customs department to proof fake legitimacy",
            id: "002",
          },
        ],
      },
    ],
  },
  // Escalation
  {
    title: "Escalation",
    desc: "Criminal is trying trying to shift to a higher level of crime with the victim",
    techniques: [
      {
        title: "Apps get privileged by unnecessary permission ",
        id: "CN0601",
      },
      {
        title:
          "Esclating into higher crimes via exploitation of emotion and Pig fattening",
        id: "CN0602",
      },
      {
        title: "Taking bank loans after stealing PII",
        id: "CN0603",
      },
      {
        title: "Malware installing more Software",
        id: "CN0604",
      },
      {
        title:
          "After hijacking social media accounts, texting connections, and requesting money, posing as the victim",
        id: "CN0605",
      },
      {
        title:
          "Execution of malware/keylogger embedded with the installed apps",
        id: "CN0606",
      },
      {
        title:
          "Opening Digital wallets account after stealing fingerprints and other PII",
        id: "CN0607",
      },
      {
        title: "Crime with the Botnet",
        id: "CN0608",
        subtechniques: [
          {
            title: "DDOS against the government",
            id: "001",
          },
          {
            title: "Sending spams for money",
            id: "002",
          },
        ],
      },
    ],
  },
  // Defense Evasion
  {
    title: "Defense Evasion",
    desc: "Consists of techniques criminals us to avoid being detected",
    techniques: [
      {
        title: "Destroying Mobile Phones/SIM Cards ",
        id: "CN0701",
      },
      {
        title: "Erasing or deleting chat or browser history ",
        id: "CN0702",
      },
      {
        title:
          "Transferring money to another account or making it cash and then hiding it in a safe place",
        id: "CN0703",
      },
      {
        title:
          "Transferring money to other Countries through Hawala and Cryptocurrency",
        id: "CN0704",
      },
      {
        title: "Use of Mule Bank Accounts",
        id: "CN0705",
      },
      {
        title: "Using VoIP Services for less traceability",
        id: "CN0706",
      },
      {
        title: "Using Bulk SMS for efficiency with less traceability",
        id: "CN0707",
      },
      {
        title: "Use of VPN/Darknet/Telegrams",
        id: "CN0708",
      },
      {
        title: "Use Of Fake SIM cards",
        id: "CN0709",
      },
      {
        title: "Use of Botnet",
        id: "CN0710",
      },
    ],
  },
  // Credential Harvesting
  {
    title: "Credential Harvesting",
    desc: "Criminal is trying to steal account names and passwords",
    techniques: [
      {
        title:
          "Phishing for Credential Harvesting (Using Social Engineering Techniques)",
        id: "CN0801",
        subtechniques: [
          {
            title: "Voice call with identity theft to get credentials / OTP",
            id: "001",
          },
          {
            title:
              "Voice call with identity theft to make user visit fake websites and ask for log in to get credentials",
            id: "002",
          },
          {
            title:
              "Getting credentials from remote access tool /screen sharing app",
            id: "003",
          },
          {
            title: "Voice call with Duping to get credential",
            id: "004",
          },
        ],
      },
      {
        title:
          "User himself giving all the credentials information trusting that the other party is Legitimate",
        id: "CN0802",
      },
      {
        title:
          "Capturing Credential details using Keylogger/Remote access tool",
        id: "CN0803",
      },
      {
        title: "Harvesting Credential from the nominal transaction",
        id: "CN0804",
      },
      {
        title: "Emotional Exploitation for Credential Access",
        id: "CN0805",
      },
      {
        title: "Shoulder Surfing",
        id: "CN0806",
      },
      {
        title: "Credential stuffing",
        id: "CN0807",
      },
      {
        title: "Theft of Crypto wallet-related information",
        id: "CN0808",
        subtechniques: [
          {
            title:
              "Targets stealing of private keys to a crypto wallet or crypto exchange login credentials",
            id: "001",
          },
          {
            title:
              "Steal credit card and account numbers, or personal information in crypto",
            id: "002",
          },
          {
            title:
              "Phishing with Identity Theft for Crypto app related Credential",
            id: "003",
          },
        ],
      },
      {
        title:
          "Brute force techniques to gain access to accounts when passwords are unknown",
        id: "CN0809",
        subtechniques: [
          {
            title: "Guessing Passwords",
            id: "001",
          },
          {
            title:
              "Cracking the password when hash values of the password are obtained",
            id: "002",
          },
          {
            title:
              "Password Spraying: use a single or small list of commonly used passwords against many different accounts to attempt to acquire valid account credentials",
            id: "003",
          },
        ],
      },
      {
        title: "Extortion",
        id: "CN0810",
      },
      {
        title:
          "Getting credential information after installing stealer malware",
        id: "CN0811",
      },
    ],
  },
  // Discovery
  {
    title: "Discovery",
    desc: "Criminal is trying to figure out victim's environment",
    techniques: [
      {
        title: "Searching areas of victim's mind to exploit",
        id: "CN0901",
      },
      {
        title:
          "After apps taking privileged access to contacts and gallery, discovering critical data",
        id: "CN0902",
      },
    ],
  },
  // Pivoting
  {
    title: "Pivoting",
    desc: "Criminal is trying to move through/take advantage/exploit through victim's environment",
    techniques: [
      {
        title: "Internal Spearphishing: Spear phishing relatives of the victim",
        id: "CN1001",
        subtechniques: [
          {
            title:
              "Texting contacts/connections from a compromised social networking profile for financial favour",
            id: "001",
          },
          {
            title:
              "Texting contacts from a compromised mobile phone for financial favour ",
            id: "002",
          },
          {
            title:
              "Texting contacts/connections from a compromised social networking profile with a phishing link ",
            id: "003",
          },
          {
            title:
              "Texting contacts from a compromised mobile phone with a phishing link",
            id: "004",
          },
        ],
      },
      {
        title: "Lateral Circulation of relevant data in the criminal community",
        id: "CN1002",
        subtechniques: [
          {
            title:
              "Circulation of contact list, call logs or other discovered details from victimized object",
            id: "001",
          },
        ],
      },
    ],
  },
  // Collection
  {
    title: "Collection",
    desc: "",
    techniques: [
      {
        title: "Collecting data after installing Remote Access Tools",
        id: "CN1101",
        subtechniques: [
          {
            title:
              "Leverage a computer's peripheral devices (e.g., microphones and webcams) or applications (e.g., voice and video call services) to capture audio recordings/video recordings for sensitive conversations/data",
            id: "001",
          },
          {
            title: "Accessing data from improperly secured cloud storage",
            id: "002",
          },
          {
            title: "Targeting user email to collect sensitive information ",
            id: "001",
          },
        ],
      },
      {
        title: "Collecting data from Key Logger",
        id: "CN1102",
      },
      {
        title:
          "After leveraging call forward / email forward / SMS forward collecting sensitive data",
        id: "CN1103",
      },
      {
        title:
          "Collecting information from a fake webpage log-in or fake form submission",
        id: "CN1104",
      },
      {
        title:
          "User himself giving the details to fake websites/apps to get his prize/offer etc.",
        id: "CN1105",
      },
      {
        title: "Obscene video Capture",
        id: "CN1106",
        subtechniques: [
          {
            title:
              "After emotionally exploiting, or while having romance, capturing Obscene video ",
            id: "001",
          },
          {
            title: "Video Capture with hidden cameras",
            id: "002",
          },
          {
            title: "Doing sextortion to collect sensitive videos",
            id: "003",
          },
        ],
      },
    ],
  },
  // Command and Control
  {
    title: "Command and Control",
    desc: "Criminal is trying to communicate with compromised objects/victim to control them",
    techniques: [
      {
        title: "Cyber Extortion",
        id: "CN1201",
      },
      {
        title: "Sextortion",
        id: "CN1202",
        subtechniques: [
          {
            title:
              "Contacting victims over phone calls/WhatsApp and doing sextortion",
            id: "001",
          },
          {
            title:
              "Contacting the victim as police and asking to settle the issue amicably ",
            id: "002",
          },
        ],
      },
      {
        title: "Blackmailing ",
        id: "CN1203",
      },
      {
        title: "Suspending user's access to Investment Apps",
        id: "CN1204",
      },
      {
        title:
          "Malware (Ransomware) encrypts the files on the device and asks for payment for the decryption",
        id: "CN1205",
      },
    ],
  },
  // Exfiltration
  {
    title: "Exfiltration",
    desc: "It comprises methods used in the Exfiltration of information and funds.",
    techniques: [
      {
        title: "Exfiltration of money from e-wallet linked bank account",
        id: "CN1301",
        subtechniques: [
          {
            title: "Exfiltration of money into criminal's UPI",
            id: "001",
          },
          {
            title: "Exfiltration of money into linked phone number",
            id: "002",
          },
          {
            title: "Exfiltration of money into unique QR",
            id: "003",
          },
          {
            title: "Exfiltration of money directly into bank account",
            id: "004",
          },
        ],
      },
      {
        title: "Exfiltration of money Using digital UPI",
        id: "CN1302",
        subtechniques: [
          {
            title: "Exfiltration of money into  criminal's UPI",
            id: "001",
          },
          {
            title: "Exfiltration of money into linked phone number",
            id: "002",
          },
          {
            title: "Exfiltration of money into unique QR",
            id: "003",
          },
          {
            title: "Exfiltration of money directly into bank account",
            id: "004",
          },
        ],
      },
      {
        title: "Exfiltration of money Using AEPS",
        id: "CN1303",
        subtechniques: [
          {
            title: "Through AEPS-enabled MicroATM ",
            id: "001",
          },
          {
            title: "Through mobile banking app.",
            id: "002",
          },
        ],
      },
      {
        title: "Exfiltration of money Using Online Banking Portal/app",
        id: "CN1304",
        subtechniques: [
          {
            title: "Taking loan",
            id: "001",
          },
          {
            title: "Paying for Investment",
            id: "002",
          },
          {
            title: "Transferring money to criminal's bank account",
            id: "003",
          },
        ],
      },
      {
        title: "Exfiltration of money Using Credit Card",
        id: "CN1305",
        subtechniques: [
          {
            title: "At online store",
            id: "001",
          },
          {
            title: "At POS",
            id: "001",
          },
        ],
      },
      {
        title: "Exfiltration of money Using Debit Card",
        id: "CN1306",
        subtechniques: [
          {
            title: "At online store",
            id: "001",
          },
          {
            title: "At POS",
            id: "001",
          },
          {
            title: "At ATM",
            id: "002",
          },
        ],
      },
      {
        title:
          "Exfiltration of money by visiting a branch and using fake cheque",
        id: "CN1307",
      },
      {
        title: "Exfiltration of money Using Crypto e- wallets",
        id: "CN1308",
      },
      {
        title: "Exfiltration of Credentials/Sensitive data",
        id: "CN1309",
        subtechniques: [
          {
            title:
              "Using automated Processing such as running the code injected in malware",
            id: "001",
          },
          {
            title: "Using USB-connected physical device",
            id: "002",
          },
        ],
      },
    ],
  },
  // Impact
  {
    title: "Impact",
    desc: "Overall impact/harm caused to the victim ",
    techniques: [
      {
        title: "Money theft",
        id: "CN1401",
      },
      {
        title: "Identity theft",
        id: "CN1402",
      },
      {
        title: "Cyberbullying ",
        id: "CN1403",
      },
      {
        title: "Defamation",
        id: "CN1404",
      },
      {
        title: "Physical injury/Death",
        id: "CN1405",
      },
      {
        title: "Emotional distress",
        id: "CN1406",
      },
      {
        title: "Disturbance in government functions",
        id: "CN1407",
      },
      {
        title: "Social disorder chaos and anarchy",
        id: "CN1408",
      },
      {
        title: "Copyright violation",
        id: "CN1409",
      },
      {
        title: "Digital dopamine addiction",
        id: "CN1410",
      },
      {
        title: "Lack of availability of necessary services",
        id: "CN1411",
      },
      {
        title: "loss of Data",
        id: "CN1412",
      },
      {
        title: "Resource Hijacking",
        id: "CN1413",
      },
      {
        title: "Data Breach",
        id: "CN1414",
      },
      {
        title: "Moral exclusion and injustice",
        id: "CN1415",
      },
      {
        title: "TAX evasion",
        id: "CN1416",
      },
    ],
  },
];

module.exports = { data };
