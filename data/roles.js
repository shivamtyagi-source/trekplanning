/*
 * Trek Fieldbook — roles
 * ---------------------------------------------------------------
 * Each role decides the tone of guidance and which column of
 * role-specific content (TREK.days[].guidance, TREK.prep[].tasks)
 * a trekker sees.
 *
 * To add a role:
 *   1. Add an entry below with a unique id.
 *   2. Add it to TF_ROLE_ORDER so onboarding shows it.
 *   3. Either add matching keys to guidance/tasks in data/trek.js,
 *      or set `contentKey` to reuse an existing column
 *      (e.g. contentKey: 'firstTime').
 * "Custom" is not a role here: a custom profile copies one of these
 * roles (its `base`) and lets the person edit their goal line.
 */
window.TF_ROLES = {
  experienced: {
    id: 'experienced',
    label: 'Experienced trekker',
    short: 'Experienced',
    tone: 'brief', // brief = no "why" explanations
    summary: 'You own most of the gear and need an audit, not a tutorial.',
    goal: 'Pace with the group, don’t surge ahead, and support others without acting as an unofficial guide.',
    defaults: { vp1: 'attempt', fitness: 'high' }
  },
  firstTime: {
    id: 'firstTime',
    label: 'First-time trekker',
    short: 'First trek',
    tone: 'explain', // explain = show the "why" behind each task
    summary: 'Calm guidance that explains the why. No summit pressure.',
    goal: 'Go as far as my body safely allows and enjoy it. No summit pressure.',
    defaults: { vp1: 'asFar', fitness: 'moderate' }
  }
};

window.TF_ROLE_ORDER = ['experienced', 'firstTime'];
