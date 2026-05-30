import { Exam, Student, ExamRoom, Registration } from './types';

// Default initial data for simulation
const DEFAULT_ROOMS: ExamRoom[] = [
  { id: 'room-1', name: '第一考场', location: 'A栋-101', capacity: 30 },
  { id: 'room-2', name: '第二考场', location: 'A栋-102', capacity: 20 },
  { id: 'room-3', name: '第三考场', location: 'B栋-201', capacity: 40 },
];

const DEFAULT_EXAMS: Exam[] = [
  {
    id: 'exam-1',
    name: '2026秋季期中高等数学评测',
    startDate: '2026-11-15',
    endDate: '2026-11-17',
    enrollmentLimit: 30,
    status: 'ongoing',
    notice: '请各位考生提前15分钟进入考场，准备好学生证及身份证，严禁携带电子设备。多科目考试请注意科目切换间歇。',
    subjects: [
      { name: '高等数学(上)', date: '2026-11-15', startTime: '09:00', endTime: '11:00', fullScore: 100, passScore: 60 },
      { name: '线性代数', date: '2026-11-15', startTime: '14:00', endTime: '16:00', fullScore: 100, passScore: 60 }
    ],
    certificateConfig: {
      title: '理学优秀结业证书',
      customText: '在 2026秋季期中高等数学评测 中表现优异，专业理论基础扎实，考核成绩优秀，特发此证。',
      orgName: '数理学院考评委员会',
      stampName: '数理学院考评专属印章',
      hasStamp: true
    }
  },
  {
    id: 'exam-2',
    name: '全国大学生英语竞赛初赛模拟',
    startDate: '2026-11-20',
    endDate: '2026-11-20',
    enrollmentLimit: 100,
    status: 'upcoming',
    notice: '考试开始后迟到15分钟不得入场。听力部分播放期间严禁交头接耳及移动，考试全线进行机考录音。',
    subjects: [
      { name: '英语综合听力与阅读', date: '2026-11-20', startTime: '14:00', endTime: '16:00', fullScore: 100, passScore: 60 }
    ],
    certificateConfig: {
      title: '英语竞赛高级合格证',
      customText: '在 全国大学生英语竞赛初赛模拟 活动中发挥出色，具备优秀的外语交流与应试能力，成绩合格，特颁此证。',
      orgName: '全国外语知识竞赛组委会',
      stampName: '外语教研考评协会',
      hasStamp: true
    }
  },
  {
    id: 'exam-3',
    name: '大学物理实验操作技能考核',
    startDate: '2026-04-15',
    endDate: '2026-04-15',
    enrollmentLimit: 10,
    status: 'ended',
    notice: '请穿戴好实验防护服，遵守物理实验室守则。实操过程注意人身与仪器安全，爱护调试元器件。',
    subjects: [
      { name: '电磁学实操', date: '2026-04-15', startTime: '10:00', endTime: '12:00', fullScore: 100, passScore: 60 }
    ],
    certificateConfig: {
      title: '物理实操技能特长证',
      customText: '圆满完成 大学物理实验操作技能考核 的系列实操评定。考察过程有较强的动手实践与学术研发潜力，特发此证。',
      orgName: '物理实验教学创新基地',
      stampName: '物理实验联合签发印鉴',
      hasStamp: true
    }
  }
];

const DEFAULT_STUDENTS: Student[] = [
  {
    id: '20260918001',
    name: '张小明',
    gender: 'male',
    grade: '2023级',
    class: '计算机1班',
    avatar: '', // Empty initially to showcase the "upload avatar notice before printing ticket" warning
    phone: '13888888888'
  },
  {
    id: '20260918002',
    name: '王建国',
    gender: 'male',
    grade: '2022级',
    class: '软件2班',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    phone: '13911112222'
  },
  {
    id: '20260918003',
    name: '李梦洁',
    gender: 'female',
    grade: '2023级',
    class: '物联网2班',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    phone: '13933334444'
  }
];

const DEFAULT_REGISTRATIONS: Registration[] = [
  // Student 2 enrolled in exam 1, with room & seat assigned, graded
  {
    id: 'reg-1',
    studentId: '20260918002',
    examId: 'exam-1',
    registeredAt: '2026-05-15 10:30',
    roomName: '第一考场',
    seatNumber: 'A-01',
    scores: { '线性代数': 85, '高等数学(上)': 92 },
    isGraded: true
  },
  // Student 3 enrolled in exam 1, with room & seat assigned, graded and failed to demonstrate logic
  {
    id: 'reg-2',
    studentId: '20260918003',
    examId: 'exam-1',
    registeredAt: '2026-05-15 11:20',
    roomName: '第一考场',
    seatNumber: 'A-02',
    scores: { '线性代数': 58, '高等数学(上)': 55 },
    isGraded: true
  },
  // Student 1 (Zhang Xiaoming) enrolled, but NOT assigned room/seat yet, not graded
  {
    id: 'reg-3',
    studentId: '20260918001',
    examId: 'exam-1',
    registeredAt: '2026-05-29 08:14',
    roomName: '',
    seatNumber: '',
    scores: {},
    isGraded: false
  },
  // Student 2 enrolled in exam 3 (physical exam), graded and passed
  {
    id: 'reg-4',
    studentId: '20260918002',
    examId: 'exam-3',
    registeredAt: '2026-04-10 14:00',
    roomName: '第二考场',
    seatNumber: 'B-04',
    scores: { '电磁学实操': 88 },
    isGraded: true
  },
  // Student 1 (Zhang Xiaoming) enrolled in exam 3, graded and passed
  {
    id: 'reg-5',
    studentId: '20260918001',
    examId: 'exam-3',
    registeredAt: '2026-04-11 15:45',
    roomName: '第二考场',
    seatNumber: 'B-05',
    scores: { '电磁学实操': 82 },
    isGraded: true
  }
];

// Helper functions for localStorage manipulation
export function getSavedData<T>(key: string, defaultValue: T): T {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(defaultValue));
    return defaultValue;
  }
  try {
    return JSON.parse(data) as T;
  } catch {
    return defaultValue;
  }
}

export function saveData<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export interface StoreState {
  exams: Exam[];
  students: Student[];
  rooms: ExamRoom[];
  registrations: Registration[];
  activeStudentId: string; // To simulate current logged-in student
}

export function initializeStore(): StoreState {
  const exams = getSavedData<Exam[]>('exam_reg_exams', DEFAULT_EXAMS);
  const students = getSavedData<Student[]>('exam_reg_students', DEFAULT_STUDENTS);
  const rooms = getSavedData<ExamRoom[]>('exam_reg_rooms', DEFAULT_ROOMS);
  const registrations = getSavedData<Registration[]>('exam_reg_registrations', DEFAULT_REGISTRATIONS);
  
  // Set default active student as Zhang Xiaoming
  const activeStudentId = getSavedData<string>('exam_reg_active_student_id', '20260918001');

  return { exams, students, rooms, registrations, activeStudentId };
}

export function saveStore(state: StoreState): void {
  saveData('exam_reg_exams', state.exams);
  saveData('exam_reg_students', state.students);
  saveData('exam_reg_rooms', state.rooms);
  saveData('exam_reg_registrations', state.registrations);
  saveData('exam_reg_active_student_id', state.activeStudentId);
}
