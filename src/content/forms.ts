import type { Field, FormDef } from "@/lib/form-types";

const name: Field = { name: "fullName", label: "Full Name", type: "text", required: true, half: true };
const email: Field = { name: "email", label: "Email Address", type: "email", required: true, half: true };
const mobile: Field = { name: "mobile", label: "Mobile Number", type: "tel", required: true, half: true };
const city: Field = { name: "city", label: "City / Area", type: "text", required: true, half: true };

const programChoices = ["Jeevan Dhara", "Swasth Saathi", "Shiksha Har Ghar"];

export const forms: Record<string, FormDef> = {
  volunteer: {
    id: "volunteer",
    code: "VOL",
    title: "Volunteer",
    eyebrow: "Volunteer",
    heading: "Give Your Time. Share Your Energy. Create Impact.",
    intro: [
      "Meaningful change needs more than financial support. It needs people who are willing to give their time, energy and skills.",
      "Whether you can volunteer regularly, occasionally or for a specific activity, there is a place for you at Aashavahini Foundation.",
    ],
    highlights: [
      { title: "On-Ground Volunteer", text: "Participate directly in community activities." },
      { title: "Online Volunteer", text: "Support digital and remote work from home." },
      { title: "Event Volunteer", text: "Help at camps, drives and events." },
      { title: "Teaching Volunteer", text: "Support education and learning activities." },
      { title: "Digital Volunteer", text: "Help with social media, content and website." },
      { title: "Creative Volunteer", text: "Photography, video and design." },
    ],
    sections: [
      {
        title: "Personal Details",
        fields: [
          name,
          {
            name: "ageGroup",
            label: "Age Group",
            type: "radio",
            required: true,
            options: ["18–25", "26–35", "36–50", "50+"],
          },
          mobile,
          email,
          city,
        ],
      },
      {
        title: "How Would You Like to Volunteer?",
        fields: [
          {
            name: "mode",
            label: "Preferred Volunteering Mode",
            type: "radio",
            required: true,
            options: ["On-ground", "Online", "Both"],
          },
          {
            name: "areas",
            label: "Areas of Interest",
            type: "checkbox",
            required: true,
            options: [
              "Education",
              "Health & Awareness",
              "Food & Nutrition",
              "Water & Community Support",
              "Community Outreach",
              "Fundraising",
              "Events",
              "Social Media",
              "Photography / Video",
              "Graphic Design",
              "Website / Technology",
              "Content Writing",
              "Administration",
              "Other",
            ],
          },
        ],
      },
      {
        title: "Your Skills",
        fields: [
          {
            name: "skills",
            label: "What skills can you contribute?",
            type: "textarea",
            placeholder:
              "Tell us about your skills, experience or anything you would like to contribute — e.g. Teaching, Graphic Design, Photography, Digital Marketing, Event Management.",
          },
        ],
      },
      {
        title: "Availability",
        fields: [
          {
            name: "frequency",
            label: "How often can you volunteer?",
            type: "radio",
            required: true,
            options: ["One-time", "Occasionally", "Weekly", "Monthly", "Project-based"],
          },
          {
            name: "days",
            label: "Preferred Days",
            type: "checkbox",
            options: ["Monday–Friday", "Saturday", "Sunday", "Flexible"],
          },
          {
            name: "time",
            label: "Preferred Time",
            type: "radio",
            options: ["Morning", "Afternoon", "Evening", "Flexible"],
          },
        ],
      },
      {
        title: "Experience",
        fields: [
          {
            name: "volunteeredBefore",
            label: "Have you volunteered with an organisation before?",
            type: "radio",
            options: ["Yes", "No"],
          },
          {
            name: "experience",
            label: "Organisation / Experience",
            type: "textarea",
            showIf: { field: "volunteeredBefore", equals: "Yes" },
          },
          {
            name: "motivation",
            label: "Why would you like to volunteer with Aashavahini Foundation?",
            type: "textarea",
          },
        ],
      },
      {
        title: "Emergency Contact (optional)",
        fields: [
          { name: "emergencyName", label: "Emergency Contact Name", type: "text", half: true },
          { name: "emergencyRelation", label: "Relationship", type: "text", half: true },
          { name: "emergencyNumber", label: "Emergency Contact Number", type: "tel", half: true },
        ],
      },
      {
        fields: [
          {
            name: "accuracy",
            label: "I confirm that the information provided by me is accurate.",
            type: "consent",
            required: true,
          },
          {
            name: "guidelines",
            label: "I agree to follow Aashavahini Foundation's volunteer guidelines and code of conduct.",
            type: "consent",
            required: true,
          },
        ],
      },
    ],
    submitLabel: "Join as a Volunteer",
    success: {
      title: "Thank You for Volunteering With Us!",
      text: "We appreciate your interest in becoming a part of Aashavahini Foundation. Our team will review your information and contact you regarding suitable volunteering opportunities.",
    },
    summary: [
      { label: "Preferred Area", field: "areas" },
      { label: "Mode", field: "mode" },
      { label: "Availability", field: "frequency" },
    ],
  },

  "host-an-activity": {
    id: "host-an-activity",
    code: "HST",
    title: "Host an Activity",
    eyebrow: "Host an Activity",
    heading: "Bring a Meaningful Activity to Your Community",
    intro: [
      "Schools, resident associations, community groups and local organisations can invite Aashavahini Foundation to organise an activity in their area.",
      "Share your idea with us — our team will review the request and get in touch to plan it together.",
    ],
    highlights: [
      { title: "Education & Digital Learning", text: "Awareness and learning sessions for children and youth." },
      { title: "Collection Drives", text: "Book, food or donation drives in your society or campus." },
      { title: "Health & Nutrition Awareness", text: "Community awareness activities." },
      { title: "Community Activities", text: "Cleanliness drives and volunteer activities." },
    ],
    sections: [
      {
        fields: [
          { name: "fullName", label: "Name / Organisation", type: "text", required: true, half: true },
          mobile,
          email,
          city,
          {
            name: "activity",
            label: "Preferred Activity",
            type: "radio",
            required: true,
            options: ["Education", "Health", "Food & Nutrition", "Water", "Donation Drive", "Awareness", "Other"],
          },
          { name: "participants", label: "Expected Participants", type: "number", half: true },
          { name: "preferredDate", label: "Preferred Date", type: "date", half: true },
          { name: "venue", label: "Venue", type: "text" },
          { name: "idea", label: "Tell us about your idea", type: "textarea", required: true },
        ],
      },
    ],
    submitLabel: "Submit Activity Request",
    success: {
      title: "Thank You for Your Activity Request!",
      text: "Our team will review your request and contact you to discuss the next steps.",
    },
    summary: [
      { label: "Activity", field: "activity" },
      { label: "Preferred Date", field: "preferredDate" },
    ],
  },

  "community-partner": {
    id: "community-partner",
    code: "CMP",
    title: "Community Partner",
    eyebrow: "Become a Community Partner",
    heading: "Work With Us to Create Local Impact",
    intro: [
      "Community partners are local businesses, schools, coaching institutes, resident associations, community groups and professionals who want to work with us on an ongoing basis in their area.",
      "Partners can help us reach local communities, offer venues or volunteers, run donation drives, support educational activities and connect local resources.",
    ],
    highlights: [
      { title: "Local Reach", text: "Help us reach the people who need support in your area." },
      { title: "Venues & Volunteers", text: "Offer a space or a team for activities." },
      { title: "Awareness & Drives", text: "Spread awareness and run donation drives." },
      { title: "Resources", text: "Connect local resources to community needs." },
    ],
    sections: [
      {
        fields: [
          { name: "organisation", label: "Organisation / Group Name", type: "text", required: true, half: true },
          { name: "fullName", label: "Contact Person", type: "text", required: true, half: true },
          mobile,
          email,
          city,
          {
            name: "areas",
            label: "We would like to support",
            type: "checkbox",
            required: true,
            options: [
              "Education",
              "Health",
              "Food & Nutrition",
              "Water",
              "Community Outreach",
              "Volunteer Activities",
              "Donation Drives",
            ],
          },
          { name: "supportType", label: "What kind of support can you provide?", type: "textarea", required: true },
          { name: "about", label: "Tell us about your organisation / community", type: "textarea" },
        ],
      },
    ],
    submitLabel: "Become a Community Partner",
    success: {
      title: "Thank You for Reaching Out!",
      text: "We're glad you want to work with us. Our team will review your details and get in touch to explore how we can create local impact together.",
    },
    summary: [{ label: "Areas", field: "areas" }],
  },

  "share-your-skills": {
    id: "share-your-skills",
    code: "SKL",
    title: "Share Your Skills",
    eyebrow: "Share Your Skills",
    heading: "Your Skills Can Make a Difference",
    intro: [
      "Not everyone wants to give money — but many people have a valuable skill to give. A teacher, a designer, a photographer, an accountant or a technologist can each strengthen our work in a unique way.",
    ],
    sections: [
      {
        fields: [
          name,
          email,
          mobile,
          city,
          { name: "profession", label: "Your Profession / Occupation", type: "text", required: true },
          {
            name: "skills",
            label: "Skills you would like to contribute",
            type: "checkbox",
            required: true,
            options: [
              "Teaching",
              "Graphic Design",
              "Website / IT",
              "Photography",
              "Video Editing",
              "Content Writing",
              "Social Media",
              "Marketing",
              "Accounting / Finance",
              "Legal Support",
              "Event Management",
              "Healthcare / Medical Skills",
              "Other",
            ],
          },
          {
            name: "time",
            label: "How much time can you contribute?",
            type: "radio",
            required: true,
            options: ["Occasionally", "Weekly", "Monthly", "Project-based"],
          },
          { name: "mode", label: "Mode", type: "radio", required: true, options: ["Online", "On-ground", "Both"] },
          { name: "howHelp", label: "Tell us how you would like to help", type: "textarea" },
        ],
      },
    ],
    submitLabel: "Share My Skills",
    success: {
      title: "Thank You for Offering Your Skills!",
      text: "Our team will review your details and reach out when there's a suitable opportunity to put your skills to meaningful use.",
    },
    summary: [
      { label: "Skills", field: "skills" },
      { label: "Time", field: "time" },
      { label: "Mode", field: "mode" },
    ],
  },

  "donate-in-kind": {
    id: "donate-in-kind",
    code: "INK",
    title: "Donate in Kind",
    eyebrow: "Donate in Kind",
    heading: "Support With Resources",
    intro: [
      "Support doesn't always have to be financial. Books, educational materials, computers, food supplies and other useful resources can also help us strengthen our community initiatives.",
    ],
    note: "We accept in-kind contributions based on current program needs, quality, safety and our ability to distribute them responsibly. Please share details first — our team will confirm before you send anything.",
    sections: [
      {
        fields: [
          name,
          { name: "organisation", label: "Organisation (optional)", type: "text", half: true },
          mobile,
          email,
          city,
          {
            name: "items",
            label: "I would like to donate",
            type: "checkbox",
            required: true,
            options: [
              "Books",
              "School Supplies",
              "Computers / Digital Devices",
              "Food Items",
              "Furniture",
              "Clothing",
              "Medical / Health Supplies",
              "Other",
            ],
          },
          { name: "itemDetails", label: "Item Details", type: "textarea", required: true },
          { name: "quantity", label: "Quantity", type: "text", half: true },
          { name: "condition", label: "Condition", type: "radio", required: true, options: ["New", "Gently Used"] },
          {
            name: "pickup",
            label: "Pickup / Drop-off preference",
            type: "radio",
            options: ["I can drop off", "Pickup needed", "Discuss"],
          },
          { name: "message", label: "Additional information", type: "textarea" },
        ],
      },
    ],
    submitLabel: "Offer In-Kind Support",
    success: {
      title: "Thank You for Your Offer!",
      text: "Our team will review your offer against current program needs and contact you about next steps. Please don't send items until we confirm.",
    },
    summary: [
      { label: "Items", field: "items" },
      { label: "Condition", field: "condition" },
    ],
  },

  fundraise: {
    id: "fundraise",
    code: "FND",
    title: "Fundraise for Us",
    eyebrow: "Fundraise for Us",
    heading: "Start a Fundraising Campaign",
    intro: [
      "Want to make a bigger difference? Create a fundraising initiative with your friends, family, workplace or community and help us support a specific cause.",
      "Celebrate a birthday by asking for contributions instead of gifts, take on a personal challenge, or bring your school or friends together for a goal.",
    ],
    highlights: [
      { title: "Birthday Fundraiser", text: "Ask friends to contribute instead of gifts." },
      { title: "School / College", text: "Rally students and parents behind a goal." },
      { title: "Personal Challenge", text: "Run, cycle or take on a challenge for a cause." },
      { title: "Friends Group", text: "Pool support with your circle." },
    ],
    note: "Fundraising pages are created after review and approval by our team.",
    sections: [
      {
        fields: [
          name,
          email,
          mobile,
          city,
          {
            name: "cause",
            label: "I want to raise funds for",
            type: "radio",
            required: true,
            options: [...programChoices, "Specific Campaign"],
          },
          { name: "goal", label: "My Fundraising Goal", type: "number", rupee: true, required: true, half: true },
          { name: "startDate", label: "Start Date", type: "date", half: true },
          { name: "endDate", label: "End Date", type: "date", half: true },
          { name: "idea", label: "What is your fundraising idea?", type: "textarea", required: true },
          {
            name: "channels",
            label: "How will you raise funds?",
            type: "checkbox",
            options: [
              "Friends & Family",
              "Social Media",
              "Workplace",
              "School / College",
              "Community Event",
              "Personal Challenge",
              "Other",
            ],
          },
        ],
      },
    ],
    submitLabel: "Submit Fundraising Request",
    success: {
      title: "Thank You for Choosing to Fundraise!",
      text: "Our team will review your request. Once approved, we'll help you set up your fundraising page and share it with your network.",
    },
    summary: [
      { label: "Cause", field: "cause" },
      { label: "Goal (₹)", field: "goal" },
    ],
  },

  "csr-partner": {
    id: "csr-partner",
    code: "CSR",
    title: "Corporate / CSR Partner",
    eyebrow: "Corporate / CSR Partner",
    heading: "Partner With Us",
    intro: [
      "Organisations can partner with Aashavahini Foundation to support community initiatives through CSR, employee engagement, volunteering, resource support or strategic partnerships.",
      "We work transparently, document activities and outcomes, and share regular progress with our partners.",
    ],
    highlights: [
      { title: "CSR Partnership", text: "Fund programs aligned with your CSR goals." },
      { title: "Employee Volunteering", text: "Meaningful engagement for your teams." },
      { title: "Project Sponsorship", text: "Sponsor a defined project with clear outcomes." },
      { title: "Long-term Partnership", text: "Build sustained community impact together." },
    ],
    sections: [
      {
        fields: [
          { name: "organisation", label: "Organisation Name", type: "text", required: true, half: true },
          { name: "fullName", label: "Contact Person", type: "text", required: true, half: true },
          { name: "designation", label: "Designation", type: "text", half: true },
          { name: "email", label: "Official Email", type: "email", required: true, half: true },
          mobile,
          { name: "city", label: "City", type: "text", required: true, half: true },
          { name: "website", label: "Website", type: "url", half: true },
          {
            name: "interests",
            label: "Interested in",
            type: "checkbox",
            required: true,
            options: [
              "CSR Partnership",
              "Employee Volunteering",
              "Project Sponsorship",
              "Education Support",
              "Healthcare Support",
              "Food & Nutrition",
              "Digital Learning",
              "In-kind Support",
              "Long-term Partnership",
            ],
          },
          {
            name: "message",
            label: "Tell us about your organisation / partnership interest",
            type: "textarea",
            required: true,
          },
        ],
      },
    ],
    submitLabel: "Discuss a Partnership",
    success: {
      title: "Thank You for Your Interest in Partnering!",
      text: "Our partnerships team will review your details and reach out to schedule a conversation.",
    },
    summary: [
      { label: "Organisation", field: "organisation" },
      { label: "Interested in", field: "interests" },
    ],
  },

  contact: {
    id: "contact",
    code: "MSG",
    title: "Contact",
    eyebrow: "Contact Us",
    heading: "Let's Connect",
    intro: [],
    sections: [
      {
        fields: [
          { name: "fullName", label: "Name", type: "text", required: true, half: true },
          { name: "email", label: "Email", type: "email", required: true, half: true },
          { name: "mobile", label: "Mobile Number", type: "tel", half: true },
          { name: "city", label: "City", type: "text", half: true },
          {
            name: "regarding",
            label: "I am contacting you regarding",
            type: "radio",
            required: true,
            options: [
              "General Enquiry",
              "Donation",
              "Volunteering",
              "Fundraising",
              "CSR / Partnership",
              "In-kind Support",
              "Media / Collaboration",
              "Other",
            ],
          },
          { name: "message", label: "Message", type: "textarea", required: true },
        ],
      },
    ],
    submitLabel: "Send Message",
    success: {
      title: "Thank You for Writing to Us!",
      text: "We've received your message and will get back to you soon.",
    },
  },
};

export const involveFormIds = Object.keys(forms).filter((k) => k !== "contact");
