import { JB_TRAY_GUIDE_PATH } from "@/lib/guides/jb-tray-guide";

/** Follow-along JB Tray 101. Same lesson for the dentist or the staff. */
export const IMPRESSION_TRAINING_PATH = `${JB_TRAY_GUIDE_PATH}/training`;

/** Training videos live in the public Supabase Storage bucket "videos" (too large for git). */
export function trainingVideoUrl(file: string): string {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/videos/training/${file}`;
}

export type LessonStep = { t: number; h: string; d: string };
export type LessonCheck = { q: string; opts: readonly string[]; a: number; why: string };
export type LessonPart = { h: string; l: readonly string[] };
export type FollowLesson = {
  id: string;
  title: string;
  start: number;
  end: number;
  goal: string;
  need?: readonly string[];
  steps: readonly LessonStep[];
  parts?: readonly LessonPart[];
  ifthen?: readonly (readonly [string, string])[];
  look?: readonly string[];
  tips?: readonly string[];
  recap?: readonly (readonly [number, string])[];
  check: LessonCheck;
};
export type QuizItem = { q: string; a: string; w: readonly string[] };
export type CaptionCue = { s: number; e: number; t: string };

export const IMPRESSION_TRAINING = {
  id: "lecture",
  pickerTitle: "Impression 101",
  pickerDetail: "The lecture",
  eyebrow: "Follow along · Dentist or staff",
  title: "JB Tray Impression 101",
  subtitle: "Take a JB Tray impression, one step at a time",
  description:
    "Eight short lessons: watch the clip, follow the steps, answer one question. Then take the final check and print the cheat sheet.",
  pills: ["8 lessons", "About 14 min of video", "Upper + lower tray"] as const,
  videoSrc: trainingVideoUrl("jbtray-101-lecture-720p.mp4"),
  videoLabel: "JB Tray clinical lecture video",
  captionsSrc: "/videos/jbtray-101-lecture.vtt",
  passScore: 8,
  storageKey: "jbtray101:v1",
  ctaLabel: "Order your first case",
  ctaHref: "/first-case",
  cheatTitle: "JB TRAY — chairside cheat sheet",
  cheatLead: "Based on the JB Tray lecture by Prof. Joon Bo Huh. Follow your kit's instructions for use.",
  readyTitle: "You are ready for your first case.",
  glossaryTitle: "Words you will hear",
  attribution:
    "Clinical content in this course follows the JB Tray lecture by Prof. Joon Bo Huh, Pusan National University School of Dentistry. Always follow the instructions for use that come with your kit.",
  lessons: [
  {
    "id": "idea",
    "title": "The big idea",
    "start": 0,
    "end": 114,
    "goal": "Understand which two steps the JB Tray removes from the denture workflow.",
    "steps": [
      {
        "t": 19.6,
        "h": "The usual way",
        "d": "For the final impression in denture treatment, a custom tray is typically used."
      },
      {
        "t": 33.5,
        "h": "Why that is hard",
        "d": "A well-fitting custom tray needs an accurate preliminary alginate impression first."
      },
      {
        "t": 44.5,
        "h": "Five steps",
        "d": "Making a denture typically takes five steps. More steps means more room for error, especially for dentists with less denture experience."
      },
      {
        "t": 85,
        "h": "Remove two steps",
        "d": "After extensive research, Prof. Huh concluded that removing two of those steps could make a real difference."
      },
      {
        "t": 95.8,
        "h": "Which two",
        "d": "Making a custom tray, and making an occlusal wax rim to record the jaw relationship."
      }
    ],
    "check": {
      "q": "Which two things does the JB Tray let you skip?",
      "opts": [
        "A custom tray and an occlusal wax rim for the jaw relationship",
        "The final impression and the try-in",
        "The preliminary impression and the delivery visit"
      ],
      "a": 0,
      "why": "Prof. Huh wanted to eliminate the need for a custom tray and for an occlusal wax rim to record the jaw relationship."
    }
  },
  {
    "id": "tray",
    "title": "Meet the tray",
    "start": 114,
    "end": 222,
    "goal": "Know what makes the JB Tray different and what the parts are for.",
    "steps": [
      {
        "t": 116,
        "h": "Border mold right in the mouth",
        "d": "The tray softens in hot water, so you shape its border directly in the mouth. It can be softened in selected areas, so you can shape one part of the border at a time."
      },
      {
        "t": 137,
        "h": "One tray, adapted to the patient",
        "d": "The idea is that a single tray size can be adapted to each patient's anatomical borders, without making a separate custom tray."
      },
      {
        "t": 148,
        "h": "See through it",
        "d": "The tray is transparent, so you can watch the soft tissues move while you take the impression."
      },
      {
        "t": 164,
        "h": "Follows the edentulous contours",
        "d": "The tray is designed around the contours of areas where teeth are missing. This makes it easier to capture the patient's anatomy."
      },
      {
        "t": 182,
        "h": "Lower tray: closed mouth",
        "d": "The lower JB Tray is designed for a closed-mouth impression. Prof. Huh believes this helps suction and retention."
      },
      {
        "t": 209,
        "h": "Four vertical-dimension rods",
        "d": "The lower tray has four rods that help you set vertical dimension and centric relation quickly."
      }
    ],
    "parts": [
      {
        "h": "Upper tray (from the slides)",
        "l": [
          "Posterior sealing area (vibrating line)",
          "Tissue stop, which makes space for the impression material",
          "POP plate or POP Bow connection part",
          "Occlusal bite table",
          "Handle, with a handle breaking part that permits mouth closure",
          "Retentive form for bite registration material"
        ]
      },
      {
        "h": "Lower tray (from the slides)",
        "l": [
          "Buccal shelf area",
          "Index for bite",
          "Occlusal table",
          "Vertical dimension rods: anterior 5 mm, posterior 4 mm high",
          "Lateral handle",
          "Tissue stop"
        ]
      }
    ],
    "check": {
      "q": "What is one advantage of the tray being transparent?",
      "opts": [
        "You can see the soft tissues move during the impression",
        "It sets faster in the mouth",
        "It needs no hot water"
      ],
      "a": 0,
      "why": "Prof. Huh calls this a major advantage: you can see the soft tissues move while taking the impression."
    }
  },
  {
    "id": "upper",
    "title": "Upper tray: soften and border mold",
    "start": 222,
    "end": 348,
    "goal": "Soften the upper tray, mold its border, and trim it to fit.",
    "need": [
      "Hot water at 70–75 °C",
      "The supplied thermometer",
      "Scissors or a cross-cut denture bur"
    ],
    "steps": [
      {
        "t": 224,
        "h": "Meet the case",
        "d": "Moderate to severe bone resorption, enlarged maxillary tuberosities, and extensive bone loss at the front of the upper jaw. This is a case of combination syndrome."
      },
      {
        "t": 240.7,
        "h": "The goal",
        "d": "The patient lives far away, so the aim was to deliver the final denture in two visits."
      },
      {
        "t": 254.3,
        "h": "Soften the tray",
        "d": "Soak it in hot water at about 70–75 °C. It softens in less than a minute. Use the supplied thermometer to keep the water above 70 °C."
      },
      {
        "t": 277.6,
        "h": "Wait for transparent",
        "d": "After about a minute the tray becomes fully transparent. That is the visual cue before you place it in the mouth."
      },
      {
        "t": 288.8,
        "h": "Place and mold",
        "d": "Gently retract the lips, press down on the palatal area, and follow your usual border-molding technique. Work the edges to get the right thickness and length."
      },
      {
        "t": 312.8,
        "h": "Take your time",
        "d": "You have about two minutes for border molding. Go slowly."
      },
      {
        "t": 332.3,
        "h": "Trim if needed",
        "d": "If an area is too thick or extends too far, trim it to fit with scissors or a cross-cut denture bur."
      }
    ],
    "ifthen": [
      [
        "An area is too thick or extends too far",
        "Trim it with scissors or a cross-cut denture bur."
      ],
      [
        "The border is not extended enough (from the slide)",
        "Push the tray gently backward with light pressure at the boundary of the soft palate and hard palate. This becomes a stop for future impressions. Wait for the color to return to white."
      ]
    ],
    "check": {
      "q": "What do you use to check the water temperature, and what must it stay above?",
      "opts": [
        "The supplied thermometer. Keep it above 70 °C",
        "Your hand. Keep it above 50 °C",
        "The tray color. Keep it above 100 °C"
      ],
      "a": 0,
      "why": "The water is about 70–75 °C, and the supplied thermometer tells you it stays above 70 °C."
    }
  },
  {
    "id": "upperimp",
    "title": "Upper final impression and handle",
    "start": 348,
    "end": 417,
    "goal": "Take the final upper impression and know what the handle and the POP Bow hole are for.",
    "steps": [
      {
        "t": 348.7,
        "h": "Adhesive, load, impress",
        "d": "Apply silicone adhesive. Load the tray with silicone impression material. Take the impression with your usual final-impression technique."
      },
      {
        "t": 364.2,
        "h": "Compare the results",
        "d": "For this patient, final impressions were taken with both a custom tray and the JB Tray. The JB Tray captured excellent detail, comparable to the custom tray in this case."
      },
      {
        "t": 385,
        "h": "Snap off the handle",
        "d": "When you take the upper and lower impressions together, snap off the JB Tray handle so it stays out of the way. A V-shaped notch makes it easy to remove."
      },
      {
        "t": 406.6,
        "h": "The POP Bow hole",
        "d": "The tray has a hole for the POP Bow. It lets you record the orientation of the occlusal plane when you take a single-arch impression."
      }
    ],
    "ifthen": [
      [
        "The POP Bow is connected on the handle of a fully edentulous patient's tray (from the slide)",
        "The slide cautions that the handle can break easily in this case."
      ]
    ],
    "check": {
      "q": "What is the V-shaped notch in the handle for?",
      "opts": [
        "Snapping the handle off when taking upper and lower impressions together",
        "Measuring vertical dimension",
        "Holding the thermometer"
      ],
      "a": 0,
      "why": "The notch makes the handle easy to remove so it does not get in the way."
    }
  },
  {
    "id": "lower",
    "title": "Lower tray: soften and border mold",
    "start": 417,
    "end": 495,
    "goal": "Mold the lower tray border step by step, with the patient helping.",
    "steps": [
      {
        "t": 419,
        "h": "Soften and place",
        "d": "Soften the lower tray in hot water, then carefully place it in the mouth. The slide recommends water over 70 °C."
      },
      {
        "t": 426.8,
        "h": "Start at the retromolar pad",
        "d": "Press the tray in the retromolar pad area to shape it."
      },
      {
        "t": 432.6,
        "h": "Tongue-side border",
        "d": "Work along the tongue-side border and ask the patient to move their tongue gently. This helps shape and extend the border."
      },
      {
        "t": 443.9,
        "h": "Take your time",
        "d": "Slow, careful border molding helps you capture a precise final impression."
      },
      {
        "t": 452,
        "h": "Check thickness and retention",
        "d": "The molded tray should have the right thickness and enough retention to sit steadily, even in a patient with severe bone resorption."
      },
      {
        "t": 468,
        "h": "Look at the finished tray",
        "d": "Notice its thickness and retentive shape. These help it stay stable in this case."
      },
      {
        "t": 484.9,
        "h": "Check the extension",
        "d": "Check that the molded border extends appropriately."
      }
    ],
    "check": {
      "q": "While you shape the tongue-side border, what do you ask the patient to do?",
      "opts": [
        "Move their tongue gently",
        "Open as wide as possible",
        "Hold their breath"
      ],
      "a": 0,
      "why": "Gentle tongue movement helps shape and extend the border."
    }
  },
  {
    "id": "bite",
    "title": "Check bite height, then lower impression",
    "start": 495,
    "end": 609,
    "goal": "Set vertical dimension with the rods, then take the closed-mouth lower impression.",
    "steps": [
      {
        "t": 496.2,
        "h": "Verify vertical dimension",
        "d": "Before the final lower closed-mouth impression, verify the vertical dimension."
      },
      {
        "t": 505,
        "h": "Use the four rods",
        "d": "The four vertical-dimension rods on the tray help you find the correct position."
      },
      {
        "t": 516,
        "h": "Trim, then check contact",
        "d": "If the rods are too high, trim them to get a stable position. Check that the rods touch the upper tray on both sides."
      },
      {
        "t": 538.2,
        "h": "Load and place",
        "d": "Once vertical dimension is set, load the tray with impression material and place it in the mouth."
      },
      {
        "t": 549.3,
        "h": "Close naturally",
        "d": "Let the patient close naturally in their habitual bite position."
      },
      {
        "t": 554.7,
        "h": "Finish border molding in place",
        "d": "Complete the border molding while the tray is in the mouth. For the cheek-side border, ask the patient to alternate between “oo” and “ee”."
      },
      {
        "t": 568,
        "h": "Open slightly, tongue up",
        "d": "Have the patient open slightly, then reach their tongue toward the upper lip. Do not open too wide, because that can distort the impression."
      },
      {
        "t": 584.9,
        "h": "Judge retention",
        "d": "With good suction and retention, the impression sits securely even with substantial bone resorption. If retention is excessive, adjust it for the patient's comfort."
      }
    ],
    "ifthen": [
      [
        "The rods are too high",
        "Trim them until the position is stable and both sides touch the upper tray."
      ],
      [
        "The patient opens too wide",
        "The impression can distort. Ask them to open only slightly."
      ]
    ],
    "check": {
      "q": "When do you verify vertical dimension for the lower arch?",
      "opts": [
        "Before the final lower closed-mouth impression",
        "After the denture is delivered",
        "Only if the patient asks"
      ],
      "a": 0,
      "why": "The slide and the narration both say to verify VD before the final lower closed-mouth impression."
    }
  },
  {
    "id": "bow",
    "title": "Front teeth, bite record, POP Bow",
    "start": 609,
    "end": 695,
    "goal": "Record the bite and attach the POP Bow so the lab gets the references it needs.",
    "steps": [
      {
        "t": 615.4,
        "h": "Optional: front tooth position",
        "d": "In some cases a fork can help record the front tooth position when more esthetic adjustment is needed."
      },
      {
        "t": 626.9,
        "h": "Record the bite",
        "d": "Place slightly softened wax on the vertical-dimension rods. Have the patient close so you can record centric relation."
      },
      {
        "t": 643.8,
        "h": "Be gentle",
        "d": "Guide the jaw gently into centric relation. Do not use excessive force."
      },
      {
        "t": 651,
        "h": "Attach the POP Bow",
        "d": "Use silicone bite registration material to attach the POP Bow at the point where the lips meet."
      },
      {
        "t": 664,
        "h": "What it sends to the lab",
        "d": "The POP Bow transfers the occlusal plane, the midline and the upper lip position."
      },
      {
        "t": 678.5,
        "h": "Left-to-right reference",
        "d": "It also gives the lab a reference for left-to-right alignment. The lab uses these references when mounting the records and arranging the teeth."
      }
    ],
    "check": {
      "q": "What does the POP Bow transfer to the lab?",
      "opts": [
        "Occlusal plane, midline, and upper lip position",
        "Tray size and silicone batch number",
        "Only the shade of the teeth"
      ],
      "a": 0,
      "why": "These three references let the lab mount the records and arrange the teeth."
    }
  },
  {
    "id": "finish",
    "title": "From records to finished dentures",
    "start": 695,
    "end": 837,
    "goal": "See how the lab uses your records, and why a wax try-in is still worth doing.",
    "steps": [
      {
        "t": 697,
        "h": "Lab: use the POP Bow",
        "d": "The technician uses the POP Bow to reference the midline and lip positions. Its markers guide mounting and the alignment of the upper and lower front teeth."
      },
      {
        "t": 720.7,
        "h": "Average mounting",
        "d": "An average mounting can be used, and the teeth can be arranged with an average setup as a starting point."
      },
      {
        "t": 736.9,
        "h": "Wax setup",
        "d": "The denture is set up in wax so you can check fit, appearance and function."
      },
      {
        "t": 746,
        "h": "Do the wax try-in",
        "d": "Prof. Huh recommends a wax try-in to check lip support and bite alignment. Two visits are possible, but a try-in is still a valuable chance to catch problems with tooth position or occlusion."
      },
      {
        "t": 770.5,
        "h": "Final adjustments, delivery",
        "d": "After final adjustments for overextensions or undercuts, deliver a stable denture with good fit and appearance."
      },
      {
        "t": 787,
        "h": "Balance the occlusion",
        "d": "Adjust the occlusion to achieve bilateral balance during lateral movements."
      },
      {
        "t": 798,
        "h": "The result",
        "d": "The denture resists displacement. Results vary by case."
      }
    ],
    "check": {
      "q": "Two visits are possible with the JB Tray. What does Prof. Huh still recommend?",
      "opts": [
        "A wax try-in, to catch tooth position or occlusion problems",
        "Skipping the lab step",
        "Remaking the tray at the second visit"
      ],
      "a": 0,
      "why": "He calls the wax try-in a valuable opportunity to catch problems, even when two visits are possible."
    }
  }
] as const satisfies readonly FollowLesson[],
  quiz: [
  {
    "q": "Which two things does the JB Tray let you skip?",
    "a": "A custom tray and an occlusal wax rim for the jaw relationship",
    "w": [
      "The final impression and the try-in",
      "The preliminary impression and the delivery visit"
    ]
  },
  {
    "q": "What water temperature softens the tray, and what must you keep it above?",
    "a": "About 70–75 °C, and keep it above 70 °C",
    "w": [
      "About 40–45 °C, and keep it above 30 °C",
      "About 100 °C, and keep it above 90 °C"
    ]
  },
  {
    "q": "What is the visual cue that the tray is ready to place?",
    "a": "It becomes fully transparent",
    "w": [
      "It turns blue",
      "It starts to bubble"
    ]
  },
  {
    "q": "An area of the upper tray is too thick or extends too far. What do you do?",
    "a": "Trim it with scissors or a cross-cut denture bur",
    "w": [
      "Leave it for the lab to fix",
      "Press harder on the palate"
    ]
  },
  {
    "q": "What goes on the tray before you load the final-impression silicone?",
    "a": "Silicone adhesive",
    "w": [
      "Petroleum jelly",
      "Wax"
    ]
  },
  {
    "q": "What is the V-shaped notch in the handle for?",
    "a": "Snapping the handle off when taking upper and lower impressions together",
    "w": [
      "Holding the thermometer",
      "Marking the midline"
    ]
  },
  {
    "q": "The vertical-dimension rods on the lower tray are too high. What do you do?",
    "a": "Trim them to get a stable position",
    "w": [
      "Add wax on top of them",
      "Have the patient open wider"
    ]
  },
  {
    "q": "For the cheek-side border on the lower tray, what do you ask the patient to do?",
    "a": "Alternate between “oo” and “ee”",
    "w": [
      "Clench their teeth hard",
      "Swallow repeatedly"
    ]
  },
  {
    "q": "What does the POP Bow transfer to the lab?",
    "a": "Occlusal plane, midline, and upper lip position",
    "w": [
      "Tray size and silicone batch number",
      "Only the shade of the teeth"
    ]
  },
  {
    "q": "Two visits are possible. What does Prof. Huh still recommend?",
    "a": "A wax try-in",
    "w": [
      "Skipping every lab check",
      "Delivering without checking the occlusion"
    ]
  }
] as const satisfies readonly QuizItem[],
  cues: [
  {
    "s": 1.92,
    "e": 2.24,
    "t": "Hello."
  },
  {
    "s": 2.62,
    "e": 11.08,
    "t": "I'm Professor Joon Bo Huh from the Department of Prosthodontics at Busan National University Dental School in Korea."
  },
  {
    "s": 11.94,
    "e": 18,
    "t": "Today I'd like to introduce the JB Tray, which I developed."
  },
  {
    "s": 19.64,
    "e": 32.38,
    "t": "Stock trays are widely used in clinical practice. In denture treatment, a custom tray is typically used for the final impression."
  },
  {
    "s": 33.54,
    "e": 42.04,
    "t": "To make a well-fitting custom tray, you first need an accurate preliminary alginate impression."
  },
  {
    "s": 44.56,
    "e": 54.42,
    "t": "Making a denture typically involves five steps. The process can be complex and time-consuming."
  },
  {
    "s": 55.56,
    "e": 80.48,
    "t": "Each step matters if you want a precise result. As the workflow gets more complicated, there's more room for error, especially for dentists with less experience in denture treatment and fabrication."
  },
  {
    "s": 85.08,
    "e": 94.84,
    "t": "After extensive research, I concluded that removing two of those steps could make a real difference in clinical practice."
  },
  {
    "s": 95.8,
    "e": 106.84,
    "t": "I wanted to eliminate the need to make a custom tray and an occlusal wax rim for recording the jaw relationship."
  },
  {
    "s": 107.9,
    "e": 113.04,
    "t": "That would make denture fabrication easier and faster."
  },
  {
    "s": 116.06,
    "e": 125.24,
    "t": "So I developed a material and technique that let you border mold directly with a tray softened in hot water."
  },
  {
    "s": 126.26,
    "e": 133.16,
    "t": "The material can be softened in selected areas, so you can shape one part of the border at a time."
  },
  {
    "s": 136.9,
    "e": 146.84,
    "t": "The idea is that a single tray size can be adapted to reach each patient's anatomical borders without fabricating a separate custom tray."
  },
  {
    "s": 147.94,
    "e": 157.94,
    "t": "The tray is transparent, so you can see the soft tissues move while taking the impression."
  },
  {
    "s": 159.42,
    "e": 161.26,
    "t": "That's a major advantage."
  },
  {
    "s": 164.02,
    "e": 179.76,
    "t": "I designed the JB Tray around the contours of edentulous areas, where teeth are missing. This makes it easier to capture the patient's oral anatomy accurately."
  },
  {
    "s": 181.62,
    "e": 192.86,
    "t": "The lower JB Tray is designed for a closed-mouth impression technique, which I believe helps improve suction and retention."
  },
  {
    "s": 193.9,
    "e": 205.22,
    "t": "We selected the material and developed the technique to support direct border molding in the mouth."
  },
  {
    "s": 208.88,
    "e": 221.2,
    "t": "The lower tray also has four vertical-dimension rows to help establish vertical dimension and centric relation quickly."
  },
  {
    "s": 224.12,
    "e": 225.16,
    "t": "Let's look at a case."
  },
  {
    "s": 225.98,
    "e": 239.56,
    "t": "This patient has moderate to severe bone resorption, enlarged maxillary tuberosities, and extensive bone loss at the front of the upper jaw. This is a case of combination syndrome."
  },
  {
    "s": 240.74,
    "e": 251.08,
    "t": "Because the patient lives far away, my goal was to deliver the final denture in two visits using the JB Tray."
  },
  {
    "s": 254.32,
    "e": 265.06,
    "t": "The JB Tray softens in less than a minute in hot water at about 70 to 75 degrees Celsius."
  },
  {
    "s": 266.04,
    "e": 274.8,
    "t": "Use the supplied thermometer to check that the water stays above 70 degrees Celsius."
  },
  {
    "s": 277.6,
    "e": 287.48,
    "t": "After about a minute, the tray becomes fully transparent. That's the visual cue shown here before the tray is placed in the mouth."
  },
  {
    "s": 288.84,
    "e": 298.46,
    "t": "Gently retract the lips, press down on the palatal area, and follow your usual border-molding technique."
  },
  {
    "s": 300.2,
    "e": 309.86,
    "t": "Work the tray edges to achieve the appropriate thickness and length."
  },
  {
    "s": 312.84,
    "e": 319.64,
    "t": "You have about two minutes for border molding, which gives you time to work."
  },
  {
    "s": 320.9,
    "e": 325.68,
    "t": "I recommend taking it slowly."
  },
  {
    "s": 332.3,
    "e": 344.4,
    "t": "If an area is too thick or extends too far, trim it to fit with scissors or a cross-cut denture bur."
  },
  {
    "s": 348.74,
    "e": 361.86,
    "t": "For the final impression, apply silicone adhesive, load the tray with silicone impression material, and take the impression using your usual final-impression technique."
  },
  {
    "s": 364.192,
    "e": 371.172,
    "t": "For this patient, I took final impressions with both a custom tray and the JB Tray."
  },
  {
    "s": 372.012,
    "e": 379.972,
    "t": "The JB Tray captured excellent detail, comparable to the custom tray in this case."
  },
  {
    "s": 385.032,
    "e": 394.992,
    "t": "When taking the upper and lower impressions together, you can snap off the JB Tray handle to keep it from getting in the way."
  },
  {
    "s": 396.491,
    "e": 401.452,
    "t": "There's a V-shaped notch in the handle to make it easier to remove."
  },
  {
    "s": 402.972,
    "e": 403.392,
    "t": "Like this."
  },
  {
    "s": 406.572,
    "e": 414.912,
    "t": "The tray also has a hole for the POP Bow, which lets you record the orientation of the occlusal plane when taking a single-arch impression."
  },
  {
    "s": 419.192,
    "e": 422.072,
    "t": "Once you've softened the lower tray in hot water,"
  },
  {
    "s": 423.772,
    "e": 426.012,
    "t": "carefully place it in the mouth."
  },
  {
    "s": 426.772,
    "e": 431.372,
    "t": "Start by pressing the tray in the retromolar pad area to shape it."
  },
  {
    "s": 432.632,
    "e": 438.692,
    "t": "Then work along the tongue-side border and ask the patient to move their tongue gently."
  },
  {
    "s": 440.112,
    "e": 442.672,
    "t": "This helps shape and extend the border."
  },
  {
    "s": 444.092,
    "e": 450.992,
    "t": "Taking your time with border molding helps you capture a precise final impression."
  },
  {
    "s": 452.012,
    "e": 464.092,
    "t": "Check that the molded tray has the right thickness and enough retention to sit steadily, even in a patient with severe bone resorption."
  },
  {
    "s": 468.292,
    "e": 478.892,
    "t": "Notice the thickness and retentive shape of the finished tray. These features help it stay stable in this case."
  },
  {
    "s": 484.932,
    "e": 493.192,
    "t": "Check that the molded border extends appropriately."
  },
  {
    "s": 496.232,
    "e": 504.112,
    "t": "Before taking the final lower closed-mouth impression, verify the vertical dimension."
  },
  {
    "s": 505.112,
    "e": 514.832,
    "t": "Use the four vertical-dimension rows on the tray to help establish the correct position."
  },
  {
    "s": 516.152,
    "e": 524.292,
    "t": "If the rows are too high, trim them to create a stable position for the impression."
  },
  {
    "s": 525.452,
    "e": 533.172,
    "t": "Check that the rows contact the upper tray on both sides."
  },
  {
    "s": 538.292,
    "e": 547.132,
    "t": "Once you've established the vertical dimension, load the tray with impression material and place it in the mouth."
  },
  {
    "s": 549.272,
    "e": 553.112,
    "t": "Let the patient close naturally in their habitual bite position."
  },
  {
    "s": 554.712,
    "e": 556.952,
    "t": "Complete the border molding while the tray is in place."
  },
  {
    "s": 558.172,
    "e": 566.852,
    "t": "For the cheek-side border, ask the patient to alternate between “oo” and “ee” to shape the edge."
  },
  {
    "s": 568.16,
    "e": 570.62,
    "t": "Have the patient open slightly."
  },
  {
    "s": 572.94,
    "e": 577.38,
    "t": "Then ask them to reach their tongue toward the upper lip."
  },
  {
    "s": 578.68,
    "e": 581.52,
    "t": "Avoid opening too wide, as this can distort the impression."
  },
  {
    "s": 584.96,
    "e": 593.44,
    "t": "With good suction and retention, the impression can sit securely even when there is substantial bone resorption."
  },
  {
    "s": 594.42,
    "e": 600.6,
    "t": "If the retention is excessive, you can adjust it for the patient's comfort."
  },
  {
    "s": 601.24,
    "e": 613,
    "t": "In this case, the JB Tray final impressions showed excellent retention and accuracy comparable to the custom-tray impression."
  },
  {
    "s": 615.36,
    "e": 625.94,
    "t": "In some cases, a fork can help record the front tooth position when more esthetic adjustment is needed."
  },
  {
    "s": 626.86,
    "e": 641.4,
    "t": "To record the bite, place slightly softened wax on the vertical-dimension rows. Have the patient close so you can record centric relation."
  },
  {
    "s": 643.76,
    "e": 648.24,
    "t": "Guide the jaw gently into centric relation and avoid using excessive force."
  },
  {
    "s": 651.1,
    "e": 662.98,
    "t": "Next, use silicone bite registration material to attach the POP Bow at the point where the lips meet."
  },
  {
    "s": 663.98,
    "e": 675.36,
    "t": "This transfers the occlusal plane, midline, and upper lip position to the lab."
  },
  {
    "s": 678.46,
    "e": 687.62,
    "t": "It also gives the lab a reference for left-to-right alignment."
  },
  {
    "s": 688.56,
    "e": 695.259,
    "t": "The lab uses these references when mounting the records and arranging the denture teeth."
  },
  {
    "s": 697.2,
    "e": 705.88,
    "t": "In the lab, the technician uses the POP Bow to reference the midline and lip positions."
  },
  {
    "s": 706.74,
    "e": 717.46,
    "t": "The POP Bow markers guide mounting and the alignment of the upper and lower anterior teeth."
  },
  {
    "s": 720.72,
    "e": 722.92,
    "t": "An average mounting can be used."
  },
  {
    "s": 724.82,
    "e": 733.56,
    "t": "The denture teeth can then be arranged using an average setup as a starting point."
  },
  {
    "s": 736.88,
    "e": 745.5,
    "t": "The denture is set up in wax so you can check fit, appearance, and function."
  },
  {
    "s": 746.32,
    "e": 753.04,
    "t": "I recommend a wax try-in to check lip support and bite alignment."
  },
  {
    "s": 754.3,
    "e": 767.52,
    "t": "This case shows that two visits are possible. A wax try-in is still a valuable opportunity to catch problems with tooth position or occlusion."
  },
  {
    "s": 770.54,
    "e": 784.58,
    "t": "After making any final adjustments for overextensions or undercuts, you can deliver a stable denture with a good fit and appearance."
  },
  {
    "s": 787.34,
    "e": 795.2,
    "t": "Adjust the occlusion to achieve bilateral balance during lateral movements."
  },
  {
    "s": 797.98,
    "e": 801.62,
    "t": "As you can see, this denture resists displacement."
  },
  {
    "s": 802.42,
    "e": 826.019,
    "t": "Results vary by case. A closed-mouth impression with the JB Tray can help create a well-extended, well-fitting tray and a stable record of vertical dimension and centric relation."
  },
  {
    "s": 826.72,
    "e": 832.96,
    "t": "Those records help support a secure, stable denture."
  },
  {
    "s": 833.92,
    "e": 834.44,
    "t": "Thank you."
  }
] as const satisfies readonly CaptionCue[],
  glossary: [
  {
    "term": "Border molding",
    "detail": "Shaping the edge of the tray so it follows the folds and movements of the patient's soft tissue."
  },
  {
    "term": "Retromolar pad",
    "detail": "The soft pad of tissue at the back end of the lower ridge."
  },
  {
    "term": "Vertical dimension (VD)",
    "detail": "How far apart the upper and lower jaws are when the mouth is closed."
  },
  {
    "term": "Centric relation (CR)",
    "detail": "A reference position of the jaws used when recording the bite."
  },
  {
    "term": "Closed-mouth impression",
    "detail": "The impression is taken while the patient closes with the loaded tray in place."
  },
  {
    "term": "Edentulous",
    "detail": "Missing teeth."
  },
  {
    "term": "Occlusal plane",
    "detail": "The imaginary plane where the upper and lower teeth meet."
  },
  {
    "term": "POP Bow",
    "detail": "A bow attached with bite registration material where the lips meet. It sends the occlusal plane, midline and upper lip position to the lab."
  }
] as const,
  cheat: [
  {
    "title": "1. Soften",
    "items": [
      "Hot water about 70–75 °C. Keep it above 70 °C (use the supplied thermometer)",
      "About a minute: the tray becomes fully transparent = ready"
    ]
  },
  {
    "title": "2. Upper tray",
    "ordered": true,
    "items": [
      "Gently retract the lips",
      "Press down on the palatal area, then your usual border molding",
      "Work edges for thickness and length. About 2 minutes. Go slowly",
      "Too thick or too long? Trim with scissors or a cross-cut denture bur"
    ]
  },
  {
    "title": "3. Final impression",
    "items": [
      "Silicone adhesive, then load with silicone impression material",
      "Usual final-impression technique",
      "Taking upper and lower together? Snap off the handle at the V-notch",
      "POP Bow hole: records occlusal plane for a single-arch impression"
    ]
  },
  {
    "title": "4. Lower tray",
    "ordered": true,
    "items": [
      "Soften, place carefully",
      "Press at the retromolar pad area",
      "Tongue-side border: patient moves tongue gently",
      "Check thickness, retention and extension"
    ]
  },
  {
    "title": "5. Lower closed-mouth impression",
    "items": [
      "Verify vertical dimension first",
      "Four rods: trim if too high; they must touch the upper tray on both sides",
      "Patient closes naturally in habitual bite",
      "Cheek side: alternate “oo” and “ee”",
      "Open slightly, tongue toward upper lip. Do not open too wide"
    ]
  },
  {
    "title": "6. Bite and POP Bow",
    "items": [
      "Slightly softened wax on the rods; patient closes into centric relation. No excessive force",
      "Attach the POP Bow with silicone bite registration material where the lips meet",
      "It sends occlusal plane, midline and upper lip position to the lab"
    ]
  },
  {
    "title": "7. Before delivery",
    "items": [
      "Wax try-in recommended: lip support and bite alignment",
      "Adjust overextensions and undercuts",
      "Adjust occlusion for bilateral balance in lateral movements"
    ]
  }
] as const,
};
