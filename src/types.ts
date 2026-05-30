export interface Subject {
  name: string;
  date: string;
  startTime: string;
  endTime: string;
  fullScore: number;
  passScore: number;
}

export interface CertificateConfig {
  title: string;
  customText: string;
  orgName: string;
  stampName: string;
  hasStamp: boolean;
  theme?: 'classic' | 'modern' | 'chinese' | 'charcoal';
  stampX?: number;
  stampY?: number;
  stampRotate?: number;
  stampColor?: string;
  watermarkText?: string;
  watermarkOpacity?: number;
  hasWatermark?: boolean;
}

export interface Exam {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  enrollmentLimit: number;
  subjects: Subject[];
  notice: string;
  certificateConfig: CertificateConfig;
  status: 'upcoming' | 'ongoing' | 'ended';
}

export interface Student {
  id: string; // Candidate ID / Badge Number
  name: string;
  gender: 'male' | 'female';
  grade: string;
  class: string;
  avatar: string; // Base64 or placeholder url
  phone: string;
  cropZoom?: number;
  cropX?: number;
  cropY?: number;
  cropRotate?: number;
}

export interface ExamRoom {
  id: string;
  name: string;
  location: string;
  capacity: number;
}

export interface Registration {
  id: string;
  studentId: string;
  examId: string;
  registeredAt: string;
  roomName: string; // Assigned Exam Room Name
  seatNumber: string; // Assigned Seat Number e.g. "A-12"
  scores: Record<string, number>; // Subject Name -> Score
  isGraded: boolean; // Has grades uploaded
}
