import { JBTRAY_CASE1 } from "@/lib/guides/jbtray-case1";
import { JBTRAY_CASE2 } from "@/lib/guides/jbtray-case2";
import { JBTRAY_CASE3 } from "@/lib/guides/jbtray-case3";
import { IMPRESSION_TRAINING } from "@/lib/guides/impression-training";

/** The JB Tray 101 lecture. Kept apart from the clinical cases in the picker. */
export const TRAINING_LECTURES = [IMPRESSION_TRAINING] as const;

/** Clinical cases. Add the next case here. */
export const TRAINING_CASES = [JBTRAY_CASE1, JBTRAY_CASE2, JBTRAY_CASE3] as const;

/** Videos a dentist can open from the training page. */
export const TRAINING_COURSES = [...TRAINING_LECTURES, ...TRAINING_CASES] as const;

export type TrainingCourse = (typeof TRAINING_COURSES)[number];

export function trainingCourseById(id: string | null | undefined): TrainingCourse {
  return TRAINING_COURSES.find((course) => course.id === id) ?? TRAINING_COURSES[0];
}
