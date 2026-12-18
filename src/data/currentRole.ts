import { jobs } from './experience';

// The newest entry in the experience data is the single source for the current employer and
// title; metadata, taglines and the static HTML all read it from here.
export const currentJob = jobs[0];

export const CURRENT_ROLE_LINE = `${currentJob.role} @ ${currentJob.company}`;
export const CURRENT_ROLE_SENTENCE = `${currentJob.role} at ${currentJob.company}`;
