import { jobs, type Job } from './experience';
import type { CmsDoc } from '@/cms/types';

// `jobs` is ordered newest first, so jobs[0] is the current job; keep that order when adding
// roles. Metadata, taglines and the static HTML all read the current role from here.
export const currentJob: Job = jobs[0];

/** The current job as the loaded CMS document lists it, falling back to the static data. */
export function currentJobFromDoc(doc: CmsDoc): Pick<Job, 'role' | 'company'> {
  const section = doc.sections.find(s => s.type === 'experience');
  return (section?.type === 'experience' && section.data.jobs[0]) || currentJob;
}

export const CURRENT_ROLE_LINE = `${currentJob.role} @ ${currentJob.company}`;
