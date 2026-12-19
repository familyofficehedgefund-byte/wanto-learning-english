import { getAllLessons, getDailyLesson } from "../shared/lessons.js";
import { publicProcedure, router } from "./_core/trpc";

export const lessonsRouter = router({
  daily: publicProcedure.query(() => getDailyLesson()),
  all: publicProcedure.query(() => getAllLessons()),
});
