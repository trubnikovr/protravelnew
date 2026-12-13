export type AuthStackParamList = {
  PhoneLogin: undefined;
  VerifyCode: {
    phone: string;
    verificationId: string;
    expiresIn: number;
    developmentCode?: string;
  };
};
