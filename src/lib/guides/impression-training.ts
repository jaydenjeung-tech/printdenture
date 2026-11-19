import { JB_TRAY_GUIDE_PATH } from "@/lib/guides/jb-tray-guide";

/** Follow-along Visit 1 course. Same sequence for the dentist or the staff. */
export const IMPRESSION_TRAINING_PATH = `${JB_TRAY_GUIDE_PATH}/training`;

export type FollowStep = {
  title: string;
  do: string;
  done: string;
  again?: string;
  note?: string;
};

export type FollowLesson = {
  id: string;
  nav: string;
  title: string;
  lead: string;
  know?: string;
  video?: boolean;
  steps?: readonly FollowStep[];
  checks?: readonly { title: string; detail: string }[];
};

export const IMPRESSION_TRAINING = {
  eyebrow: "Follow along · Dentist or staff",
  title: "JB Tray Impression 101",
  subtitle: "Do the step. Stop when it says you are done.",
  description:
    "Stay on this page while you work. A dentist or a staff member can follow the same steps. The dentist confirms the records before they are sent.",
  finishWith: [
    "An upper final impression",
    "A lower impression with vertical dimension and centric relation",
    "A POP Bow record of the occlusal plane, the lip, and the anterior teeth",
  ],
  lessons: [
    {
      id: "setup",
      nav: "Set up",
      title: "Put these where you can reach them",
      lead: "Do this before the patient sits. You are ready when every line is on the tray table.",
      checks: [
        { title: "Upper JB Tray and lower JB Tray", detail: "One of each, from the set." },
        { title: "POP Bow", detail: "You attach it at the end, with the patient at rest." },
        { title: "Water at 70–75°C", detail: "For softening the moldable section." },
        { title: "Tray adhesive and impression material", detail: "Used after the border is shaped." },
        { title: "Silicone bite registration or wax", detail: "Used to record centric relation on the lower tray." },
      ],
    },
    {
      id: "watch",
      nav: "Watch",
      title: "Watch the pass once",
      lead: "Watch the video all the way through. Then come back and do Upper with the patient. Pause the video when you want a step to match what is in your hands.",
      video: true,
    },
    {
      id: "upper",
      nav: "Upper",
      title: "Upper tray",
      lead: "Three moves. Finish this tray before you start the lower one.",
      know: "The moldable part is the section that softens. The frame is the rigid part. The handle has a V-cut if you remove it, and a place to attach the POP Bow.",
      steps: [
        {
          title: "Soften the moldable section",
          do: "Put that section in water at 70–75°C for about 1 minute.",
          done: "The moldable section is pliable.",
        },
        {
          title: "Shape the border",
          do: "Seat the tray and shape the border to the patient’s anatomy. Working time is over 2 minutes.",
          done: "The border follows the anatomy.",
          again: "If it cools before the border is adapted, soften it again and repeat.",
        },
        {
          title: "Take the final impression",
          do: "Apply tray adhesive and impression material, then take the final upper impression.",
          done: "The final maxillary impression is in the tray.",
          note: "The POP Bow can attach to the tray handle. If both jaws are taken at once, remove the handle along the V-cut so the lip can move and the face is easier to see.",
        },
      ],
    },
    {
      id: "lower",
      nav: "Lower",
      title: "Lower tray",
      lead: "Five moves. The POP Bow is the last one, with the patient at rest.",
      know: "The lower tray has the same moldable part, frame, and handle, plus VD rods. Each mark on a rod is 1 mm. The anterior rod is marked to 5 mm. The posterior rod is marked to 4 mm.",
      steps: [
        {
          title: "Soften the moldable section",
          do: "Put that section in water at 70–75°C for about 1 minute.",
          done: "The moldable section is pliable.",
        },
        {
          title: "Shape the border",
          do: "Seat the tray and shape the border to the mandibular anatomy.",
          done: "The border follows the anatomy.",
          again: "If it is not adapted, soften it again and repeat.",
        },
        {
          title: "Set the vertical dimension",
          do: "Adjust the VD rods to the vertical dimension for this record. Use the 1 mm marks. The anterior rod goes to 5 mm. The posterior rod goes to 4 mm.",
          done: "The rods hold the vertical dimension you are recording.",
        },
        {
          title: "Take the impression with the mouth closed",
          do: "Apply tray adhesive and impression material. Take the impression with a closed-mouth technique.",
          done: "The lower impression is in the tray.",
        },
        {
          title: "Record centric relation, then the POP Bow",
          do: "Record centric relation with silicone bite registration or wax. Then, with the patient at rest, attach the POP Bow to the lower border of the upper lip.",
          done: "Centric relation is on the record, and the POP Bow carries the occlusal plane, the upper lip position, and the anterior tooth position.",
        },
      ],
    },
    {
      id: "check",
      nav: "Check",
      title: "Check, then scan",
      lead: "Read each line out loud. When every line is yes, scan the records and upload them with the case.",
      checks: [
        {
          title: "The impression includes the VD rods",
          detail: "Vertical dimension is on the tray, not only in a note.",
        },
        {
          title: "Centric relation is recorded",
          detail: "Silicone bite registration or wax, from the lower-tray step.",
        },
        {
          title: "The POP Bow record is with the case",
          detail: "Occlusal plane, upper lip position, and anterior tooth position.",
        },
      ],
    },
  ] satisfies readonly FollowLesson[],
} as const;
