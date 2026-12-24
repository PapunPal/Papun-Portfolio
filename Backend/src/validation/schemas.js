const { z } = require('zod');

const optionalUrl = z
  .string()
  .trim()
  .max(1000)
  .refine(
    (v) =>
      v === '' ||
      v.startsWith('/') ||
      v.startsWith('#') ||
      /^https?:\/\//i.test(v) ||
      /^mailto:/i.test(v) ||
      /^tel:/i.test(v),
    { message: 'URL must start with https://, http://, mailto:, /, or #' }
  )
  .optional()
  .default('');

const shortText = (max = 200) => z.string().trim().max(max).optional().default('');

const profileSchema = z.object({
  brandName: z.string().trim().min(1, 'Brand name is required').max(60),
  fullName: z.string().trim().min(1, 'Full name is required').max(120),
  headline: z.string().trim().min(1, 'Headline is required').max(200),
  subheadline: shortText(500),
  availabilityBadge: shortText(120),
  shortBio: shortText(600),
  aboutParagraphs: z.array(z.string().trim().max(2000)).max(12).optional().default([]),
  interests: shortText(600),
  coursework: shortText(600),
  heroImageUrl: optionalUrl,
  aboutImageUrl: optionalUrl,
  resumeUrl: optionalUrl,
  resumeFilename: shortText(180),
  email: z.string().trim().email('Enter a valid email address').or(z.literal('')).optional().default(''),
  phone: shortText(40),
  location: shortText(160),
  footerTagline: shortText(300),
  seoTitle: shortText(120),
  seoDescription: shortText(320),
  stats: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(60),
        value: z.string().trim().min(1).max(20),
      })
    )
    .max(6)
    .optional()
    .default([]),
});

const socialLinkSchema = z.object({
  platform: z.string().trim().min(1, 'Platform is required').max(40),
  label: z.string().trim().min(1, 'Label is required').max(60),
  url: optionalUrl.refine((v) => v.length > 0, { message: 'URL is required' }),
  isPublished: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).optional(),
});

const skillSchema = z.object({
  title: z.string().trim().min(1, 'Skill name is required').max(80),
  category: z.string().trim().min(1).max(60).optional().default('Technical'),
  description: shortText(400),
  proficiency: z.coerce.number().int().min(0).max(100).optional().default(80),
  link: optionalUrl,
  isPublished: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).optional(),
});

const experienceSchema = z.object({
  role: z.string().trim().min(1, 'Role is required').max(120),
  company: z.string().trim().min(1, 'Company is required').max(120),
  location: shortText(120),
  employmentType: shortText(60),
  startDate: shortText(40),
  endDate: shortText(40),
  isCurrent: z.boolean().optional().default(false),
  description: shortText(1200),
  highlights: z.array(z.string().trim().max(400)).max(15).optional().default([]),
  companyUrl: optionalUrl,
  isPublished: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).optional(),
});

const educationSchema = z.object({
  degree: z.string().trim().min(1, 'Degree is required').max(140),
  institution: z.string().trim().min(1, 'Institution is required').max(160),
  fieldOfStudy: shortText(120),
  location: shortText(120),
  startDate: shortText(40),
  endDate: shortText(40),
  grade: shortText(40),
  description: shortText(800),
  isPublished: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).optional(),
});

const projectSchema = z.object({
  title: z.string().trim().min(1, 'Project title is required').max(140),
  shortDescription: shortText(400),
  description: shortText(3000),
  role: shortText(100),
  category: z.string().trim().max(60).optional().default('Web App'),
  startDate: shortText(40),
  endDate: shortText(40),
  technologies: z.array(z.string().trim().max(50)).max(20).optional().default([]),
  imageUrl: optionalUrl,
  gallery: z.array(z.string().trim().max(1000)).max(10).optional().default([]),
  githubUrl: optionalUrl,
  liveUrl: optionalUrl,
  isFeatured: z.boolean().optional().default(false),
  isPublished: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).optional(),
});

const certificateSchema = z.object({
  title: z.string().trim().min(1, 'Certificate title is required').max(160),
  issuer: z.string().trim().min(1, 'Issuer is required').max(120),
  issueDate: shortText(40),
  description: shortText(600),
  credentialUrl: optionalUrl,
  fileUrl: optionalUrl,
  fileType: z.enum(['image', 'pdf', '']).optional().default('image'),
  isPublished: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).optional(),
});

const testimonialSchema = z.object({
  authorName: z.string().trim().min(1, 'Name is required').max(100),
  authorRole: shortText(120),
  organization: shortText(120),
  quote: z.string().trim().min(1, 'Quote is required').max(1200),
  avatarUrl: optionalUrl,
  isPublished: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).optional(),
});

const achievementSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(140),
  issuer: shortText(120),
  date: shortText(40),
  description: shortText(600),
  link: optionalUrl,
  isPublished: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).optional(),
});

const navItemSchema = z.object({
  label: z.string().trim().min(1, 'Label is required').max(40),
  href: optionalUrl.refine((v) => v.length > 0, { message: 'Link target is required' }),
  isCta: z.boolean().optional().default(false),
  isPublished: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).optional(),
});

const sectionsSchema = z.object({
  sections: z
    .array(
      z.object({
        key: z.string().trim().min(1).max(40),
        eyebrow: shortText(60),
        title: z.string().trim().min(1, 'Section title is required').max(120),
        subtitle: shortText(300),
        isVisible: z.boolean(),
      })
    )
    .min(1)
    .max(20),
});

const reorderSchema = z.object({
  ids: z.array(z.string().trim().min(1)).min(1),
});

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required').max(200),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(10, 'New password must be at least 10 characters').max(200),
});

const contactSchema = z.object({
  name: z.string().trim().min(1, 'Please enter your name').max(120),
  email: z.string().trim().email('Please enter a valid email address').max(180),
  subject: shortText(160),
  message: z.string().trim().min(5, 'Message must be at least 5 characters').max(4000),
});

const newsletterSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').max(180),
});

const ENTITY_SCHEMAS = {
  socialLinks: socialLinkSchema,
  skills: skillSchema,
  experiences: experienceSchema,
  education: educationSchema,
  projects: projectSchema,
  certificates: certificateSchema,
  testimonials: testimonialSchema,
  achievements: achievementSchema,
  navItems: navItemSchema,
};

function parseOrThrow(schema, payload) {
  const result = schema.safeParse(payload);
  if (!result.success) {
    const first = result.error.issues[0];
    const err = new Error(first ? `${first.path.join('.') || 'Input'}: ${first.message}` : 'Invalid input');
    err.status = 400;
    err.details = result.error.issues.map((i) => ({
      field: i.path.join('.'),
      message: i.message,
    }));
    throw err;
  }
  return result.data;
}

module.exports = {
  profileSchema,
  sectionsSchema,
  reorderSchema,
  loginSchema,
  changePasswordSchema,
  contactSchema,
  newsletterSchema,
  ENTITY_SCHEMAS,
  parseOrThrow,
};
