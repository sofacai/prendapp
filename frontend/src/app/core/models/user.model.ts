export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  roleId: number;
  role?: Role;
  isEmailVerified: boolean;
  isActive: boolean;
  createdAt: Date;
  lastLoginAt?: Date;
  emailVerificationToken?: string;
  emailVerificationTokenExpiry?: Date;
  passwordResetToken?: string;
  passwordResetTokenExpiry?: Date;
}

export interface Role {
  id: number;
  name: string;
  description: string;
}

export interface CreateUserRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  roleId: number;
}

export interface UpdateUserRequest {
  firstName: string;
  lastName: string;
  roleId: number;
  isActive: boolean;
}

export interface UserDto {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  roleId: number;
  roleName: string;
  isEmailVerified: boolean;
  isActive: boolean;
  createdAt: Date;
  lastLoginAt?: Date;
}