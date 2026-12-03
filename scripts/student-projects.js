import { studentDemoProjects } from '../src/lib/student-demo-projects.js';
import { demoAccounts, studentProjectDemoPasswordHash } from './demo-accounts.js';

const studentProfiles = {
  usr_student_2: {
    email: 'maya@capstonehub.test',
    bio: 'Full-stack developer focused on accessible and privacy-conscious interfaces.',
  },
  usr_student_3: {
    email: 'liam@capstonehub.test',
    bio: 'Developer focused on verifiable academic credentials.',
  },
  usr_student_4: {
    email: 'anika@capstonehub.test',
    bio: 'Student researcher exploring auditable voting systems.',
  },
  usr_student_5: {
    email: 'sofia@capstonehub.test',
    bio: 'Student developer interested in sustainability and data visualization.',
  },
};

export async function seedStudentProjectAccounts(database) {
  for (const { studentId: id, name } of studentDemoProjects) {
    if (id === demoAccounts.student.id) continue;

    const { email, bio } = studentProfiles[id];
    const role = 'STUDENT';
    await database.user.upsert({
      where: { id, email, role },
      update: { passwordHash: studentProjectDemoPasswordHash },
      create: {
        id,
        email,
        name,
        role,
        bio,
        department: 'Computer Science & Engineering',
        passwordHash: studentProjectDemoPasswordHash,
      },
    });
  }
}

export async function seedStudentProjectTeams(database) {
  for (const { teamId: id, teamName: name, studentId: leaderId } of studentDemoProjects) {
    await database.team.upsert({
      where: { id, leaderId },
      update: {},
      create: { id, name, leaderId },
    });
    await database.teamMember.upsert({
      where: { teamId_userId: { teamId: id, userId: leaderId } },
      update: { isLeader: true },
      create: { teamId: id, userId: leaderId, isLeader: true },
    });
  }

  // Maya moves from the original shared demo team to her own project.
  await database.teamMember.deleteMany({
    where: { teamId: 'team_alpha', userId: 'usr_student_2', isLeader: false },
  });
}

export async function allocateDemoStudentProjects(database) {
  for (const { projectId: id, teamId } of studentDemoProjects) {
    await database.project.update({
      where: { id, OR: [{ allocatedTeamId: null }, { allocatedTeamId: teamId }] },
      data: { allocatedTeamId: teamId },
    });
  }
}
