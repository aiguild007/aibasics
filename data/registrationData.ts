import { RegistrationData } from '../pages/RegisterPage';

// Source: MySQL `registrationdetails` JOIN `usernames` ON id_number, fetched via MySQL MCP on 2026-12-16.
export interface DbUserRow {
  idNumber: string;
  data: RegistrationData;
}

export const dbUsers: DbUserRow[] = [
  {
    idNumber: 'User001SS',
    data: {
      firstName: 'First', lastName: 'Name', email: 'first@gmail.co.ss',
      phoneNumber: '1111111111', occupation: 'Doctor', gender: 'Male',
      password: 'Testing@123', confirmPassword: 'Testing@123', acceptAge: true,
    },
  },
  {
    idNumber: 'User002SS',
    data: {
      firstName: 'Second', lastName: 'Name', email: 'second@gmail.co.ss',
      phoneNumber: '2222222222', occupation: 'Engineer', gender: 'Female',
      password: 'Testing@123', confirmPassword: 'Testing@123', acceptAge: true,
    },
  },
  {
    idNumber: 'User003SS',
    data: {
      firstName: 'Third', lastName: 'Name', email: 'third@gmail.co.ss',
      phoneNumber: '3333333333', occupation: 'Scientist', gender: 'Male',
      password: 'Testing@123', confirmPassword: 'Testing@123', acceptAge: true,
    },
  },
  {
    idNumber: 'User004SS',
    data: {
      firstName: 'Fourth', lastName: 'Name', email: 'fourth@gmail.co.ss',
      phoneNumber: '4444444444', occupation: 'Student', gender: 'Female',
      password: 'Testing@123', confirmPassword: 'Testing@123', acceptAge: true,
    },
  },
  {
    idNumber: 'User005SS',
    data: {
      firstName: 'Fifth', lastName: 'Name', email: 'fifth@gmail.co.ss',
      phoneNumber: '5555555555', occupation: 'Doctor', gender: 'Male',
      password: 'Testing@123', confirmPassword: 'Testing@123', acceptAge: true,
    },
  },
];

// Unique email per run so duplicate-account logic (negative test) stays deterministic across repeated executions.
export function withUniqueEmail(row: DbUserRow): RegistrationData {
  const stamp = Date.now();
  const [local, domain] = (row.data.email ?? 'user@gmail.com').split('@');
  return { ...row.data, email: `${local}+${stamp}@${domain}` };
}
