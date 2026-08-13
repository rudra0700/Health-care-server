import { Gender } from "../../../../generated/prisma/enums";

// before update
// export type IDoctorUpdateInput = {
//   email: string;
//   contactNumber: string;
//   gender: Gender;
//   appointmentFee: number;
//   name: string;
//   address: string;
//   registrationNumber: string;
//   experience: number;
//   qualification: string;
//   currentWorkingPlace: string;
//   designation: string;
//   isDeleted: boolean;
//   specialities: {
//     specialityIds: string;
//     isDeleted?: boolean;
//   }[];
// };

// after update
export type IDoctorFilterRequest = {
  searchTerm?: string | undefined;
  email?: string | undefined;
  contactNumber?: string | undefined;
  gender?: string | undefined;
  specialties?: string | undefined;
};

export type IDoctorUpdate = {
  name?: string;
  profilePhoto?: string;
  contactNumber?: string;
  address?: string;
  registrationNumber?: string;
  experience?: number;
  gender?: "MALE" | "FEMALE";
  appointmentFee?: number;
  qualification?: string;
  currentWorkingPlace?: string;
  designation?: string;
  // NEW: Simplified specialty management
  specialties?: string[]; // Array of specialty IDs to add
  removeSpecialties?: string[]; // Array of specialty IDs to remove
};

export type ISpecialties = {
  specialtiesId: string;
  isDeleted?: null;
};
