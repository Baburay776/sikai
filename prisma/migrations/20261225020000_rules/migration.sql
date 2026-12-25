-- Rules Prisma cannot express.
ALTER TABLE "Session" ADD CONSTRAINT "Session_one_owner" CHECK (("staffId" IS NULL) <> ("studentId" IS NULL));
ALTER TABLE "Staff" ADD CONSTRAINT "Staff_school_by_role" CHECK (("role" = 'SUPER_ADMIN') = ("schoolId" IS NULL));
ALTER TABLE "ClassSection" ADD CONSTRAINT "ClassSection_grade" CHECK ("grade" BETWEEN 1 AND 10);
ALTER TABLE "Question" ADD CONSTRAINT "Question_difficulty" CHECK ("difficulty" BETWEEN 1 AND 3);
CREATE UNIQUE INDEX "AcademicYear_one_current" ON "AcademicYear" ("schoolId") WHERE "isCurrent";
CREATE UNIQUE INDEX "Curriculum_one_current" ON "CurriculumVersion" ((1)) WHERE "isCurrent";
