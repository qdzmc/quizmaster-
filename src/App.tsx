import React, { useState, useEffect } from 'react';
import {
  School,
  User,
  Users,
  Settings,
  ClipboardList,
  CheckCircle2,
  XCircle,
  Plus,
  Search,
  Printer,
  Award,
  Trash2,
  X,
  AlertTriangle,
  Calendar,
  Clock,
  Sliders,
  Check,
  FileText,
  Upload,
  RefreshCw,
  Sparkles,
  BookmarkCheck,
  BadgeAlert,
  Fingerprint,
  Lock,
  Mail,
  UserPlus,
  LogIn,
  ShieldAlert,
  Flame,
  ShieldCheck
} from 'lucide-react';

import { Exam, Student, ExamRoom, Registration, Subject } from './types';
import { initializeStore, saveStore, StoreState } from './data';

// A set of beautiful predefined illustration avatars for easy avatar upload simulation
const MOCK_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&fit=crop&q=80',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&fit=crop&q=80',
];

export default function App() {
  // Store States
  const [exams, setExams] = useState<Exam[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [rooms, setRooms] = useState<ExamRoom[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [activeStudentId, setActiveStudentId] = useState<string>('');

  // Active view states
  const [viewRole, setViewRole] = useState<'student' | 'admin'>('student');
  const [studentTab, setStudentTab] = useState<'profile' | 'exams' | 'tickets'>('exams');
  const [adminTab, setAdminTab] = useState<'exams' | 'rooms' | 'seats' | 'grades'>('exams');

  // Modal active prints simulation
  const [showTicketModal, setShowTicketModal] = useState<boolean>(false);
  const [selectedTicketReg, setSelectedTicketReg] = useState<Registration | null>(null);

  const [showCertModal, setShowCertModal] = useState<boolean>(false);
  const [selectedCertReg, setSelectedCertReg] = useState<Registration | null>(null);

  // Warnings / Notification toasts
  const [avatarWarning, setAvatarWarning] = useState<string | null>(null);

  // Form states for creating general exams
  const [newExamName, setNewExamName] = useState('');
  const [newExamStart, setNewExamStart] = useState('2026-11-15');
  const [newExamEnd, setNewExamEnd] = useState('2026-11-17');
  const [newExamLimit, setNewExamLimit] = useState(40);
  const [newExamNotice, setNewExamNotice] = useState('请带齐证件提前进场，严禁携带违规电子物品。');
  const [newExamSubjects, setNewExamSubjects] = useState<Subject[]>([
    { name: '专业基础知识(笔试)', date: '2026-11-15', startTime: '09:00', endTime: '11:00', fullScore: 100, passScore: 60 }
  ]);
  const [newCertTitle, setNewCertTitle] = useState('核心技能培训合格证');
  const [newCertText, setNewCertText] = useState('在 本次统考评定系列科目 中表现优异，通过实践与学术实操双重检验，成绩达标，特发此证。');
  const [newCertOrg, setNewCertOrg] = useState('全国专业能力认证鉴定会');
  const [newCertStamp, setNewCertStamp] = useState('职业技能评估考试专用章');
  const [newCertHasStamp, setNewCertHasStamp] = useState(true);

  // New Cert Config Substates
  const [newCertTheme, setNewCertTheme] = useState<'classic' | 'modern' | 'chinese' | 'charcoal'>('classic');
  const [newCertStampX, setNewCertStampX] = useState(0);
  const [newCertStampY, setNewCertStampY] = useState(0);
  const [newCertStampRotate, setNewCertStampRotate] = useState(15);
  const [newCertStampColor, setNewCertStampColor] = useState('#ef4444');
  const [newCertWatermarkText, setNewCertWatermarkText] = useState('OFFICIAL COGNITIVE');
  const [newCertWatermarkOpacity, setNewCertWatermarkOpacity] = useState(0.1);
  const [newCertHasWatermark, setNewCertHasWatermark] = useState(true);

  // Auth States
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('exam_reg_logged_in') === 'true';
  });
  const [userRole, setUserRole] = useState<'student' | 'admin'>(() => {
    return (localStorage.getItem('exam_reg_user_role') as 'student' | 'admin') || 'student';
  });
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authRoleChoice, setAuthRoleChoice] = useState<'student' | 'admin'>('student');
  const [loginIdInput, setLoginIdInput] = useState('');
  const [loginPassInput, setLoginPassInput] = useState('');

  // Student Register State Helpers
  const [regId, setRegId] = useState('');
  const [regName, setRegName] = useState('');
  const [regGender, setRegGender] = useState<'male' | 'female'>('male');
  const [regGrade, setRegGrade] = useState('2023级');
  const [regClass, setRegClass] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regCodeInput, setRegCodeInput] = useState('');
  const [regSentCode, setRegSentCode] = useState<string>('');
  const [regCounter, setRegCounter] = useState<number>(0);
  const [emailModalCode, setEmailModalCode] = useState<string | null>(null);

  // Subject inputs helpers
  const [subName, setSubName] = useState('');
  const [subDate, setSubDate] = useState('2026-11-15');
  const [subStart, setSubStart] = useState('09:00');
  const [subEnd, setSubEnd] = useState('11:00');
  const [subFull, setSubFull] = useState(100);
  const [subPass, setSubPass] = useState(60);

  // Room inputs helpers
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomLocation, setNewRoomLocation] = useState('');
  const [newRoomCapacity, setNewRoomCapacity] = useState(30);

  // Student editor edits
  const [editName, setEditName] = useState('');
  const [editGender, setEditGender] = useState<'male' | 'female'>('male');
  const [editGrade, setEditGrade] = useState('2023级');
  const [editClass, setEditClass] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAvatar, setEditAvatar] = useState('');
  const [editZoom, setEditZoom] = useState(1);
  const [editCropX, setEditCropX] = useState(0);
  const [editCropY, setEditCropY] = useState(0);
  const [editRotate, setEditRotate] = useState(0);

  // Search/Filters
  const [examSearch, setExamSearch] = useState('');
  const [adminExamFilter, setAdminExamFilter] = useState('');
  const [scoresInput, setScoresInput] = useState<Record<string, Record<string, number>>>({}); // regId -> subjectName -> score

  // Load configuration on startup
  useEffect(() => {
    const store = initializeStore();
    setExams(store.exams);
    setStudents(store.students);
    setRooms(store.rooms);
    setRegistrations(store.registrations);
    setActiveStudentId(store.activeStudentId);

    // Set initial values for editable student form
    const currentStudent = store.students.find(s => s.id === store.activeStudentId);
    if (currentStudent) {
      setEditName(currentStudent.name);
      setEditGender(currentStudent.gender);
      setEditGrade(currentStudent.grade);
      setEditClass(currentStudent.class);
      setEditPhone(currentStudent.phone);
      setEditAvatar(currentStudent.avatar);
      setEditZoom(currentStudent.cropZoom || 1);
      setEditCropX(currentStudent.cropX || 0);
      setEditCropY(currentStudent.cropY || 0);
      setEditRotate(currentStudent.cropRotate || 0);
    }

    if (store.exams.length > 0) {
      setAdminExamFilter(store.exams[0].id);
    }
  }, []);

  // Verification code countdown timer
  useEffect(() => {
    if (regCounter > 0) {
      const timer = setTimeout(() => setRegCounter(regCounter - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [regCounter]);

  // Save state back to local storage on adjustments
  const triggerSave = (
    nextExams: Exam[],
    nextStudents: Student[],
    nextRooms: ExamRoom[],
    nextRegs: Registration[],
    nextActiveId: string
  ) => {
    const state: StoreState = {
      exams: nextExams,
      students: nextStudents,
      rooms: nextRooms,
      registrations: nextRegs,
      activeStudentId: nextActiveId
    };
    saveStore(state);
  };

  // Synchronize dynamic editing values when switching simulated students
  const handleStudentSwitch = (studentId: string) => {
    setActiveStudentId(studentId);
    const target = students.find(s => s.id === studentId);
    if (target) {
      setEditName(target.name);
      setEditGender(target.gender);
      setEditGrade(target.grade);
      setEditClass(target.class);
      setEditPhone(target.phone);
      setEditAvatar(target.avatar);
      setEditZoom(target.cropZoom || 1);
      setEditCropX(target.cropX || 0);
      setEditCropY(target.cropY || 0);
      setEditRotate(target.cropRotate || 0);
    }
    // Dismiss warning
    setAvatarWarning(null);
    triggerSave(exams, students, rooms, registrations, studentId);
  };

  // Submit Login Handler
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (authRoleChoice === 'admin') {
      if (loginIdInput === 'admin' && loginPassInput === 'admin123') {
        localStorage.setItem('exam_reg_logged_in', 'true');
        localStorage.setItem('exam_reg_user_role', 'admin');
        setIsLoggedIn(true);
        setViewRole('admin');
        setUserRole('admin');
        alert('教务管理员验证通过！已成功登入安全主台控制系统。');
      } else {
        alert('警告：教务管理员或安全通行密钥不匹配！\n默认评估账号：admin | 默认密码：admin123');
      }
    } else {
      // Student login
      const cleanedId = loginIdInput.trim();
      if (!cleanedId) {
        alert('学生身份证号/准考编号不能为空！');
        return;
      }
      const existingStudent = students.find(s => s.id === cleanedId);
      if (existingStudent) {
        localStorage.setItem('exam_reg_logged_in', 'true');
        localStorage.setItem('exam_reg_user_role', 'student');
        localStorage.setItem('exam_reg_active_student_id', cleanedId);
        setIsLoggedIn(true);
        setViewRole('student');
        setUserRole('student');
        setActiveStudentId(cleanedId);
        handleStudentSwitch(cleanedId);
        alert(`欢迎重返报考大厅，考生 [${existingStudent.name}] 同学！`);
      } else {
        alert(`未找到该考生编号 (学号) ："${cleanedId}"\n请检查您输入的考籍号；或者请直接切换至下方“立即注册建档”创建新的考籍身份！`);
      }
    }
  };

  // Quick preset login helper
  const handleQuickPresetLogin = (studentId: string) => {
    localStorage.setItem('exam_reg_logged_in', 'true');
    localStorage.setItem('exam_reg_user_role', 'student');
    localStorage.setItem('exam_reg_active_student_id', studentId);
    setIsLoggedIn(true);
    setViewRole('student');
    setUserRole('student');
    setActiveStudentId(studentId);
    handleStudentSwitch(studentId);
    const stub = students.find(s => s.id === studentId);
    alert(`⚡️ 快捷授权登录成功！当前考生身份：${stub ? stub.name : studentId}`);
  };

  // Submit Register Handler (with dynamic simulated code check)
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const idClean = regId.trim();
    const nameClean = regName.trim();
    const classClean = regClass.trim();
    if (!idClean || !nameClean || !classClean) {
      alert('请将必填信息（学考编码、真实姓名、专业班级）输入完整！');
      return;
    }
    if (idClean.length < 5) {
      alert('考试身份证件号/学籍卡号最少为 5 位数字或字符！');
      return;
    }
    // Check duplication
    if (students.some(s => s.id === idClean)) {
      alert(`非常抱歉，该准号身份证/已在系统中报名： [ ${idClean} ] 在系统中已存在报考档案！请直接使用该账号登录。`);
      return;
    }

    // Check Email Verification
    if (!regEmail.trim()) {
      alert('请输入合法的激活通知邮箱用于接收准考通知！');
      return;
    }
    if (!regSentCode || regCodeInput.trim() !== regSentCode) {
      alert('重要提示：邮箱激活校验验证码不匹配或已超时失效！\n请先点击“获取验证码”按钮并在视觉弹窗中查看接收验证码后再输入。');
      return;
    }

    const createdStudent: Student = {
      id: idClean,
      name: nameClean,
      gender: regGender,
      grade: regGrade,
      class: classClean,
      phone: regPhone || '未留电话',
      avatar: '' // Empty initially, prompts warning
    };

    const nextStudents = [...students, createdStudent];
    setStudents(nextStudents);
    
    // Automatically construct empty registrations or let them enroll in real-time
    triggerSave(exams, nextStudents, rooms, registrations, idClean);
    
    // Log directly in
    localStorage.setItem('exam_reg_logged_in', 'true');
    localStorage.setItem('exam_reg_user_role', 'student');
    localStorage.setItem('exam_reg_active_student_id', idClean);
    setIsLoggedIn(true);
    setViewRole('student');
    setUserRole('student');
    setActiveStudentId(idClean);
    setEditName(nameClean);
    setEditGender(regGender);
    setEditGrade(regGrade);
    setEditClass(classClean);
    setEditPhone(regPhone);
    setEditAvatar('');
    
    alert(`恭喜！您的国家统考学籍卡自助建档注册成功！\n请不要忘记上传并裁剪您的个人1寸证件免冠照。`);
  };

  // Trigger Send E-mail simulation code
  const triggerSendEmailVerifyCode = () => {
    if (!regEmail.includes('@') || regEmail.length < 5) {
      alert('请先输入有效的考生电子邮箱地址！');
      return;
    }
    const code = Math.floor(1000 + Math.random() * 9000).toString(); // 4 digit string
    setRegSentCode(code);
    setRegCounter(60);
    setEmailModalCode(code); // Trigger cute desktop alert window with the simulator email content!
  };

  const handleLogout = () => {
    localStorage.removeItem('exam_reg_logged_in');
    localStorage.removeItem('exam_reg_user_role');
    setIsLoggedIn(false);
    alert('您已退出当前考务管理与报考账户，欢迎下次使用！');
  };

  // Synchronize cropped values of current active student to local and store
  const syncCropToActiveStudent = (zoom: number, x: number, y: number, rot: number) => {
    const updated = students.map(s => {
      if (s.id === activeStudentId) {
        return {
          ...s,
          cropZoom: zoom,
          cropX: x,
          cropY: y,
          cropRotate: rot
        };
      }
      return s;
    });
    setStudents(updated);
    triggerSave(exams, updated, rooms, registrations, activeStudentId);
  };

  // Add new subject to exam builder list
  const addSubjectRow = () => {
    if (!subName.trim()) {
      alert('请输入科目名称！');
      return;
    }
    const newSubject: Subject = {
      name: subName,
      date: subDate,
      startTime: subStart,
      endTime: subEnd,
      fullScore: subFull,
      passScore: subPass
    };
    setNewExamSubjects([...newExamSubjects, newSubject]);
    setSubName('');
  };

  // Remove subject row in creator
  const removeSubjectRow = (index: number) => {
    const updated = [...newExamSubjects];
    updated.splice(index, 1);
    setNewExamSubjects(updated);
  };

  // Create a brand new exam
  const handleCreateExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExamName.trim()) {
      alert('请填写考试名称！');
      return;
    }
    if (newExamSubjects.length === 0) {
      alert('请至少为考试配置一个科目！');
      return;
    }

    const uniqueId = 'exam-' + Date.now();
    const created: Exam = {
      id: uniqueId,
      name: newExamName,
      startDate: newExamStart,
      endDate: newExamEnd,
      enrollmentLimit: Number(newExamLimit),
      notice: newExamNotice,
      status: 'upcoming',
      subjects: newExamSubjects,
      certificateConfig: {
        title: newCertTitle,
        customText: newCertText,
        orgName: newCertOrg,
        stampName: newCertStamp,
        hasStamp: newCertHasStamp,
        theme: newCertTheme,
        stampX: Number(newCertStampX),
        stampY: Number(newCertStampY),
        stampRotate: Number(newCertStampRotate),
        stampColor: newCertStampColor,
        watermarkText: newCertWatermarkText,
        watermarkOpacity: Number(newCertWatermarkOpacity),
        hasWatermark: newCertHasWatermark
      }
    };

    const updatedExams = [created, ...exams];
    setExams(updatedExams);
    triggerSave(updatedExams, students, rooms, registrations, activeStudentId);

    // Reset Form States
    setNewExamName('');
    setNewExamSubjects([{ name: '公共科目测试(笔试)', date: '2026-11-15', startTime: '09:00', endTime: '11:00', fullScore: 100, passScore: 60 }]);
    setAdminExamFilter(uniqueId);
    alert(`“${newExamName}” 考试任务创建并发布成功！您可以切回学生端进行报名体验。`);
  };

  // Create customized exam room configuration
  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName.trim() || !newRoomLocation.trim()) {
      alert('请填写考场名称及物理地点！');
      return;
    }
    const created: ExamRoom = {
      id: 'room-' + Date.now(),
      name: newRoomName,
      location: newRoomLocation,
      capacity: Number(newRoomCapacity)
    };

    const updatedRooms = [...rooms, created];
    setRooms(updatedRooms);
    triggerSave(exams, students, updatedRooms, registrations, activeStudentId);

    setNewRoomName('');
    setNewRoomLocation('');
    alert(`新考场 “${newRoomName}” 部署设立成功！`);
  };

  // Auto assign seats algorithm
  const triggerSeatAssignment = (examId: string) => {
    const targetExam = exams.find(e => e.id === examId);
    if (!targetExam) return;

    // Filter registrations of this specific exam
    const examRegs = registrations.filter(r => r.examId === examId);
    if (examRegs.length === 0) {
      alert('该考试当前暂无学生报名！请先前往【学生端】选中模拟人点按“立即报名”后再安排。');
      return;
    }

    // Assigning logic sequencially
    let roomIndex = 0;
    let seatNum = 1;
    let assignmentCount = 0;

    const modifiedRegs = registrations.map(reg => {
      if (reg.examId !== examId) return reg;

      // Find available slot
      while (roomIndex < rooms.length) {
        const room = rooms[roomIndex];
        if (seatNum <= room.capacity) {
          const formattedSeat = `A${String(seatNum).padStart(2, '0')}`;
          seatNum++;
          assignmentCount++;
          return {
            ...reg,
            roomName: room.name + ` (${room.location})`,
            seatNumber: formattedSeat
          };
        } else {
          // Switch to next room
          roomIndex++;
          seatNum = 1;
        }
      }
      return reg;
    });

    setRegistrations(modifiedRegs);
    triggerSave(exams, students, rooms, modifiedRegs, activeStudentId);

    if (assignmentCount < examRegs.length) {
      alert(`排位排考完成！总排座：${assignmentCount}人。部分考生由于总考场容量不足未能排上，请到 【考场配置】增设新考场。`);
    } else {
      alert(`考场考位自动编排排定大获成功！顺利为 ${assignmentCount} 名考生分配机考机位与考室编码。`);
    }
  };

  // Modify or save student profile registration
  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim() || !editClass.trim()) {
      alert('姓名、年级、班级为基础必填字段！');
      return;
    }

    const updatedStudents = students.map(s => {
      if (s.id === activeStudentId) {
        return {
          ...s,
          name: editName,
          gender: editGender,
          grade: editGrade,
          class: editClass,
          phone: editPhone,
          avatar: editAvatar
        };
      }
      return s;
    });

    setStudents(updatedStudents);
    triggerSave(exams, updatedStudents, rooms, registrations, activeStudentId);
    alert('个人学籍资料更新保存成功！');
  };

  // Fast avatar pick tool handler
  const handleQuickAvatarPick = (url: string) => {
    setEditAvatar(url);
    setEditZoom(1);
    setEditCropX(0);
    setEditCropY(0);
    setEditRotate(0);
    // Auto sync
    const updatedStudents = students.map(s => {
      if (s.id === activeStudentId) {
        return { 
          ...s, 
          avatar: url,
          cropZoom: 1,
          cropX: 0,
          cropY: 0,
          cropRotate: 0
        };
      }
      return s;
    });
    setStudents(updatedStudents);
    triggerSave(exams, updatedStudents, rooms, registrations, activeStudentId);
  };

  // Native files conversion to base64
  const handleNativeAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        const base64 = uploadEvent.target?.result as string;
        setEditAvatar(base64);
        setEditZoom(1);
        setEditCropX(0);
        setEditCropY(0);
        setEditRotate(0);
        
        // Auto Sync
        const updatedStudents = students.map(s => {
          if (s.id === activeStudentId) {
            return { 
              ...s, 
              avatar: base64,
              cropZoom: 1,
              cropX: 0,
              cropY: 0,
              cropRotate: 0
            };
          }
          return s;
        });
        setStudents(updatedStudents);
        triggerSave(exams, updatedStudents, rooms, registrations, activeStudentId);
      };
      reader.readAsDataURL(files[0]);
    }
  };

  const handleZoomChange = (val: number) => {
    setEditZoom(val);
    syncCropToActiveStudent(val, editCropX, editCropY, editRotate);
  };

  const handleCropXChange = (val: number) => {
    setEditCropX(val);
    syncCropToActiveStudent(editZoom, val, editCropY, editRotate);
  };

  const handleCropYChange = (val: number) => {
    setEditCropY(val);
    syncCropToActiveStudent(editZoom, editCropX, val, editRotate);
  };

  const handleRotateChange = (val: number) => {
    setEditRotate(val);
    syncCropToActiveStudent(editZoom, editCropX, editCropY, val);
  };

  const triggerAutoFaceCrop = () => {
    setEditZoom(1.45);
    setEditCropX(0);
    setEditCropY(-8);
    setEditRotate(0);
    syncCropToActiveStudent(1.45, 0, -8, 0);
    alert('✨ 智能生物人脸识别截取完成！系统已依据证件照比例自动锁定双眼、中庭、下颌核心位置。');
  };

  // Registrate student for exam (Online signup)
  const handleEnrollExam = (examId: string) => {
    const targetExam = exams.find(e => e.id === examId);
    if (!targetExam) return;

    // Check existing signups
    const alreadySigned = registrations.some(r => r.studentId === activeStudentId && r.examId === examId);
    if (alreadySigned) {
      alert('您已经报名该项考试测评，无需重复填报！可到我的准考证处查阅。');
      return;
    }

    // Check capacity limit
    const totalEnrolled = registrations.filter(r => r.examId === examId).length;
    if (totalEnrolled >= targetExam.enrollmentLimit) {
      alert('抱歉，该考试名额在当前注册期已被抢报满员！请联系考务组核准人员名额。');
      return;
    }

    // Register active profile
    const created: Registration = {
      id: 'reg-' + Date.now(),
      studentId: activeStudentId,
      examId: examId,
      registeredAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      roomName: '',
      seatNumber: '',
      scores: {},
      isGraded: false
    };

    const updatedRegs = [...registrations, created];
    setRegistrations(updatedRegs);
    triggerSave(exams, students, rooms, updatedRegs, activeStudentId);
    alert(`恭喜您，在线报考 “${targetExam.name}” 提交成功！请等待考点教务分配考室与机考座位。`);
  };

  // Cancel Enrollment
  const handleCancelEnroll = (regId: string) => {
    if (!confirm('确定要退报该场考试吗？退报将释放您的报考席位并清除已排座位。')) return;
    const nextRegs = registrations.filter(r => r.id !== regId);
    setRegistrations(nextRegs);
    triggerSave(exams, students, rooms, nextRegs, activeStudentId);
  };

  // Admission ticket generator (supports avatar verification check)
  const triggerPrintTicket = (reg: Registration) => {
    const student = students.find(s => s.id === reg.studentId);
    if (!student || !student.avatar) {
      setAvatarWarning(`提示：无法完成查阅或打印！系统未检测到 ${student?.name || '您'} 的电子证件照头像。请先在个人资料配置证件近照，然后再打印，以便入场核验。`);
      setStudentTab('profile'); // Send them to upload profile
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setAvatarWarning(null);
    setSelectedTicketReg(reg);
    setShowTicketModal(true);
  };

  // Verify passing scores logic on custom levels
  const getExamResultStatus = (reg: Registration, exam: Exam) => {
    if (!reg.isGraded) return { isPassed: false, text: '待考评分' };
    
    // Check if score is populated and matches passScore requirements on all subjects
    let allPassed = true;
    const scoresKeys = Object.keys(reg.scores);
    
    if (scoresKeys.length === 0) return { isPassed: false, text: '无成绩单' };

    exam.subjects.forEach(sub => {
      const studentScore = reg.scores[sub.name] ?? 0;
      if (studentScore < sub.passScore) {
        allPassed = false;
      }
    });

    return {
      isPassed: allPassed,
      text: allPassed ? '审核合格' : '未合格(有科目未达合格线)'
    };
  };

  // Trigger preview custom certificater card
  const triggerPrintCertificate = (reg: Registration) => {
    const exam = exams.find(e => e.id === reg.examId);
    if (!exam) return;

    const result = getExamResultStatus(reg, exam);
    if (!result.isPassed) {
      alert('对不起！您的该场考试科目未能达到设置的合格及格线，无法授予结业合格证书，请继续加油学习。');
      return;
    }

    setSelectedCertReg(reg);
    setShowCertModal(true);
  };

  // Save manual offline input student scores
  const handleSaveStudentScore = (regId: string, subjectName: string, val: number) => {
    const scoreVal = Math.min(100, Math.max(0, val)); // restrict 0-100 limits
    
    const updated = registrations.map(reg => {
      if (reg.id === regId) {
        const nextScores = { ...reg.scores, [subjectName]: scoreVal };
        return {
          ...reg,
          scores: nextScores,
          isGraded: true
        };
      }
      return reg;
    });

    setRegistrations(updated);
    triggerSave(exams, students, rooms, updated, activeStudentId);
  };

  // Fast score fills helpers for simple testing
  const handleQuickPresetScores = (examId: string, type: 'all-pass' | 'all-fail') => {
    const updated = registrations.map(reg => {
      if (reg.examId === examId) {
        const targetExam = exams.find(e => e.id === examId);
        if (!targetExam) return reg;

        const presetScores: Record<string, number> = {};
        targetExam.subjects.forEach(sub => {
          presetScores[sub.name] = type === 'all-pass' ? Math.floor(Math.random() * 20) + Math.max(80, sub.passScore) : Math.floor(Math.random() * 10) + Math.max(0, sub.passScore - 12);
        });

        return {
          ...reg,
          scores: presetScores,
          isGraded: true
        };
      }
      return reg;
    });

    setRegistrations(updated);
    triggerSave(exams, students, rooms, updated, activeStudentId);
    alert(`预设模拟分数一键快速生成完毕！学生端已可同步实时查阅并打印合格证。`);
  };

  // Reset demo databases completely
  const handleResetSystemDemo = () => {
    if (confirm('确定要清除浏览器并置回系统出厂预置模拟数据吗？这将会清空您自定义新增的考试及学籍卡数据。')) {
      localStorage.removeItem('exam_reg_exams');
      localStorage.removeItem('exam_reg_students');
      localStorage.removeItem('exam_reg_rooms');
      localStorage.removeItem('exam_reg_registrations');
      localStorage.removeItem('exam_reg_active_student_id');
      window.location.reload();
    }
  };

  // Active student reference helper
  const activeStudent = students.find(s => s.id === activeStudentId) || students[0];

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col justify-between font-sans relative overflow-hidden">
        {/* Decorative background grids */}
        <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] opacity-60 pointer-events-none"></div>
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse pointer-events-none"></div>
        <div className="absolute top-1/2 right-10 w-80 h-80 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 pointer-events-none"></div>

        {/* Global Modal email simulator (simulated interactive box) */}
        {emailModalCode && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden relative text-white">
              <div className="bg-gradient-to-r from-indigo-900 to-slate-900 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Mail className="h-5 w-5 text-indigo-400" />
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-ping"></span>
                  </div>
                  <span className="text-xs font-bold tracking-wider text-indigo-200 font-mono">虚拟教务网络云邮箱 · 收信中</span>
                </div>
                <button 
                  type="button"
                  onClick={() => setEmailModalCode(null)} 
                  className="text-slate-400 hover:text-white bg-slate-800 p-1.5 rounded-full transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="p-6 space-y-4 font-sans text-left">
                <div className="flex items-center justify-between text-xs text-slate-400 font-mono border-b border-slate-800 pb-3">
                  <div>
                    <p>发件人：<span className="text-indigo-300">chsi-noreply@moe.edu.cn</span></p>
                    <p className="mt-1">收件人：<span className="text-emerald-400">{regEmail}</span></p>
                  </div>
                  <span className="bg-indigo-950 text-indigo-300 px-2.5 py-1 rounded border border-indigo-800">国家考籍管理专用</span>
                </div>
                <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-850 font-sans">
                  <p className="text-sm font-bold text-slate-100 flex items-center gap-1.5 leading-relaxed">
                    🎓 国家高等院校统考网上系统 - 账户激活电子授权凭证
                  </p>
                  <div className="text-xs text-slate-400 space-y-2 leading-relaxed">
                    <p>尊敬的考生 {regName || '您好'}：</p>
                    <p>您好！教务云系统正协助您建立并激活唯一的国家计算机及专业统学能力考评档案卡。</p>
                    <p className="font-bold text-slate-200">本次学籍卡注册双因子认证的一次性通行验证码如下：</p>
                  </div>
                  <div className="flex items-center justify-between py-3 px-4 bg-indigo-950/60 rounded-xl border border-indigo-900/60 my-2">
                    <span className="text-2xl font-mono font-black text-indigo-300 tracking-widest">{emailModalCode}</span>
                    <button 
                      type="button"
                      onClick={() => {
                        setRegCodeInput(emailModalCode);
                        alert('已自动将 4 位模拟邮箱验证码填入注册验证框！');
                        setEmailModalCode(null);
                      }}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition-colors flex items-center gap-1"
                    >
                      一键填入验证码
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-500">提示：本邮件由国家考评统教务系统自动分发，请勿直接回复。系统默认通过时间为60秒内有效。</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <header className="bg-white border-b border-slate-200/80 px-6 py-4 shadow-sm z-10 no-print">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/30">
                <School className="h-6 w-6 text-white" />
              </div>
              <div className="text-left">
                <h1 className="font-bold text-lg text-slate-900 font-display tracking-wide m-0">QuizMaster 考试编排与线上报名系统</h1>
                <p className="text-xs text-slate-500 -mt-1 font-mono">在线报考 · 智能考位分配 · 合格证高保真定制 & 打印 v2.5</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="bg-emerald-50 text-emerald-600 border border-emerald-200 text-xs px-2.5 py-1 rounded-full font-bold flex items-center gap-1 select-none">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                线上考务系统处于正常响应状态
              </span>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto w-full px-4 lg:px-6 py-6 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10 flex-1">
          
          {/* Left / Center Card - Main Authenticator Form (7 Columns) */}
          <section className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
            
            {/* Upper Tab switch Login / Register */}
            <div className="flex border-b border-slate-100 bg-slate-50/50">
              <button
                type="button"
                onClick={() => { setAuthMode('login'); setAuthRoleChoice('student'); }}
                className={`flex-1 text-center py-4 text-xs sm:text-sm font-bold tracking-wider transition-all duration-300 ${
                  authMode === 'login' && authRoleChoice === 'student'
                    ? 'bg-white border-b-2 border-indigo-600 text-indigo-600 font-black'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/50 font-normal'
                }`}
              >
                🎓 学生安全校验登录
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className={`flex-1 text-center py-4 text-xs sm:text-sm font-bold tracking-wider transition-all duration-300 ${
                  authMode === 'register'
                    ? 'bg-white border-b-2 border-indigo-600 text-indigo-600 font-black'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/50 font-normal'
                }`}
              >
                ✨ 考生自主建档注册
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode('login'); setAuthRoleChoice('admin'); }}
                className={`flex-1 text-center py-4 text-xs sm:text-sm font-bold tracking-wider transition-all duration-300 ${
                  authMode === 'login' && authRoleChoice === 'admin'
                    ? 'bg-white border-b-2 border-indigo-600 text-indigo-600 font-black'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/50 font-normal'
                }`}
              >
                ⚙️ 考务管理员入口
              </button>
            </div>

            <div className="p-6 sm:p-10 text-left">
              {authMode === 'login' ? (
                /* Login Block */
                <form onSubmit={handleLoginSubmit} className="space-y-6">
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-slate-800 flex items-center gap-1.5 font-sans">
                      {authRoleChoice === 'admin' ? <Settings className="h-5 w-5 text-indigo-600" /> : <User className="h-5 w-5 text-indigo-600" />}
                      {authRoleChoice === 'admin' ? '教务管理员超级验证授权' : '考生统一核验证照及成绩登录'}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-light">
                      {authRoleChoice === 'admin' 
                        ? '请输入国家统考教务主控管理员超级通行账号与安全密匙，登录后可在全局后台管理考试、录入成绩及定制证书。'
                        : '请输入您的已注册身份证件号(学号)登录考评通自主大厅。新用户请切换至上方“考生自主建档注册”建立考试卡。'
                      }
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-600 block">
                        {authRoleChoice === 'admin' ? '管理员通行账号 (ID):' : '您的考生身份证号/学卡号 / 准考注册码：'}
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          placeholder={authRoleChoice === 'admin' ? '管理员极速体验工号 admin' : '请输入您的注册身份证号/学号'}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 pr-10 text-slate-850"
                          value={loginIdInput}
                          onChange={(e) => setLoginIdInput(e.target.value)}
                        />
                        <span className="absolute right-3.5 top-3.5 text-slate-400">
                          {authRoleChoice === 'admin' ? <ShieldAlert className="h-5 w-5" /> : <Fingerprint className="h-5 w-5" />}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-600 block">系统配发安全密钥 (Password)：</label>
                      <div className="relative">
                        <input
                          type="password"
                          required
                          placeholder={authRoleChoice === 'admin' ? '预设管理暗号 admin123' : '学生端极速认证无需强置密码（输入任意如 123 即可）'}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-100 pr-10 text-slate-850"
                          value={loginPassInput}
                          onChange={(e) => setLoginPassInput(e.target.value)}
                        />
                        <span className="absolute right-3.5 top-3.5 text-slate-400">
                          <Lock className="h-5 w-5" />
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold py-3 rounded-xl text-xs sm:text-sm tracking-widest transition-all shadow-md shadow-indigo-100 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogIn className="h-4.5 w-4.5" /> 验证并接入互联网教务系统
                  </button>

                  <div className="bg-amber-50 rounded-xl border border-amber-200 p-4 text-xs text-amber-800 space-y-1">
                    <p className="font-bold flex items-center gap-1">📌 教务教研体验与评审急速登录小技巧：</p>
                    <p>• <b>管理员双因子认证码</b>：用户名 <span className="font-mono bg-amber-100 px-1 py-0.5 rounded font-bold">admin</span>，密码 <span className="font-mono bg-amber-100 px-1 py-0.5 rounded font-bold">admin123</span></p>
                    <p>• <b>考生急速直登</b>：可直接在一侧 “预置快捷测试考生” 库中选择任意历史考生，一键点击急速登入，免除手动输入的繁文缛节！</p>
                  </div>
                </form>
              ) : (
                /* Register Block */
                <form onSubmit={handleRegisterSubmit} className="space-y-4 text-left">
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-slate-800 flex items-center gap-1.5 font-sans">
                      <UserPlus className="h-5 w-5 text-indigo-600" />
                      国家高等院校考籍网上自助注册建档
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-light">
                      学生可以自助向云端教务系统输入个人卡号、班级年级，经模拟 2FA 双因邮箱，建立合法的防伪考籍。
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600">自定义报考考籍卡号 (必填项)</label>
                      <input
                        type="text"
                        required
                        placeholder="请输入数字学卡号，如 20260215"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-855 focus:outline-none focus:border-indigo-500 font-mono"
                        value={regId}
                        onChange={(e) => setRegId(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600">考生真实姓名 (证书所用印名)</label>
                      <input
                        type="text"
                        required
                        placeholder="请输入考生姓名"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-855 focus:outline-none focus:border-indigo-500 font-bold"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600 block mb-1">考生性别 Choice</label>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setRegGender('male')}
                          className={`flex-1 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                            regGender === 'male'
                              ? 'bg-indigo-50 border-indigo-300 text-indigo-700 font-bold'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          🙋‍♂️ 男
                        </button>
                        <button
                          type="button"
                          onClick={() => setRegGender('female')}
                          className={`flex-1 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                            regGender === 'female'
                              ? 'bg-rose-50 border-rose-300 text-rose-700 font-bold'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-rose-50'
                          }`}
                        >
                          🙋‍♀️ 女
                        </button>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600">所属入学级段</label>
                      <select
                        className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs text-slate-855 focus:outline-none"
                        value={regGrade}
                        onChange={(e) => setRegGrade(e.target.value)}
                      >
                        <option value="2023级">2023级 (大三/高段)</option>
                        <option value="2024级">2024级 (大二/中段)</option>
                        <option value="2025级">2025级 (大一/新段)</option>
                        <option value="2026级">2026级 (统考直招)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600">班级代号及专业 (必填)</label>
                      <input
                        type="text"
                        required
                        placeholder="如：计算科学一班"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-855 focus:outline-none focus:border-indigo-500"
                        value={regClass}
                        onChange={(e) => setRegClass(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 border-t border-slate-100 pt-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600">随身手机联系方式</label>
                      <input
                        type="text"
                        placeholder="如 13912345678"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:outline-none"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600">核验电子邮箱 (仿真2FA通道)</label>
                      <input
                        type="email"
                        required
                        placeholder="如 official@moe.gov.cn"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:outline-none font-mono"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Simulated E-mail Verification Code section with interactive simulator helper */}
                  <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 w-full text-left space-y-2.5">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1.5">
                      <span className="text-xs font-bold text-indigo-900 flex items-center gap-1">📨 双微双引 2FA 教育邮箱核安全：</span>
                      <button
                        type="button"
                        onClick={triggerSendEmailVerifyCode}
                        disabled={regCounter > 0}
                        className={`px-3 py-1 text-[11px] font-bold rounded-md transition-all shadow-sm cursor-pointer ${
                          regCounter > 0
                            ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                        }`}
                      >
                        {regCounter > 0 ? `等待重试 (${regCounter}s)` : '立刻下发模拟安全凭证码'}
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        placeholder="输入右侧接收到 4 位数字激活码"
                        className="bg-white border border-slate-200 rounded-lg p-2 text-xs text-center font-mono font-black tracking-widest text-slate-855 flex-1 focus:outline-indigo-500"
                        value={regCodeInput}
                        onChange={(e) => setRegCodeInput(e.target.value)}
                      />
                      <div className="text-[10px] text-slate-400 leading-tight w-40 shrink-0 font-light flex items-center">
                        提示：点击左方按钮即可完成一键虚拟凭证推送，绝无拦截。
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl text-xs sm:text-sm tracking-widest transition-all shadow-md mt-1 cursor-pointer"
                  >
                    立刻激活全新考生账户
                  </button>

                  <div className="flex justify-center items-center gap-1.5 text-xs pt-1">
                    <span className="text-slate-500">已有卡号？</span>
                    <button
                      type="button"
                      onClick={() => setAuthMode('login')}
                      className="text-indigo-600 hover:underline font-bold"
                    >
                      切换回学生/教务登录
                    </button>
                  </div>
                </form>
              )}
            </div>

          </section>

          {/* Right Column - Simulator Mail Box & Presets Panel (5 Columns) */}
          <aside className="lg:col-span-5 space-y-6">
            
            {/* Box A: Simple Preset Test Accounts Selector */}
            <div className="bg-white rounded-3xl border border-slate-200 p-5 md:p-6 shadow-sm text-left space-y-4">
              <div className="border-b border-slate-100 pb-2 flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <Flame className="h-4.5 w-4.5 text-orange-500" />
                  考评体验一键急速登入
                </h4>
                <span className="text-[10px] text-slate-400 font-mono">Presets QuickLogin</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed font-light">
                为极力方便您审查系统所建立的流程闭环，在此直接展示系统中已存在的教务预设考生，点击一键授权直达报考系统：
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {students.map((student) => (
                  <button
                    key={student.id}
                    type="button"
                    onClick={() => handleQuickPresetLogin(student.id)}
                    className="flex flex-col items-start bg-slate-50/70 hover:bg-indigo-50/50 hover:border-indigo-200 border border-slate-150 rounded-2xl p-3 text-left transition-all group cursor-pointer"
                  >
                    <div className="flex items-center gap-2 w-full">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs font-display overflow-hidden shrink-0">
                        {student.avatar ? (
                          <img src={student.avatar} alt="avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          student.name.charAt(0)
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-800 flex items-center gap-1 group-hover:text-indigo-700 transition-colors truncate">
                          {student.name} 
                          <span className="text-[9px] bg-slate-200 px-1 rounded text-slate-500 shrink-0">{student.gender === 'male' ? '男' : '女'}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 font-sans truncate">{student.class}</p>
                      </div>
                    </div>
                    <div className="border-t border-slate-100/80 mt-2.5 pt-1.5 w-full flex justify-between items-center text-[10px] text-slate-500 font-mono">
                      <span>考籍ID: {student.id}</span>
                      <span className="text-indigo-600 font-bold group-hover:underline font-bold">一键直登 →</span>
                    </div>
                  </button>
                ))}
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-700 min-w-0">
                  <ShieldCheck className="h-4.5 w-4.5 text-indigo-600 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-bold font-sans">教务主控管理员凭证</p>
                    <p className="text-[10px] text-slate-400 font-mono truncate">ID: admin | Pass: admin123</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setLoginIdInput('admin');
                    setLoginPassInput('admin123');
                    setAuthRoleChoice('admin');
                    setAuthMode('login');
                    alert('已自动将教务限制密钥 admin/admin123 填至表单中，请点击左侧登录按钮登入！');
                  }}
                  className="bg-slate-800 hover:bg-slate-900 text-white font-bold px-3 py-1.5 rounded-lg text-[10px] transition-all cursor-pointer shrink-0"
                >
                  填入表单
                </button>
              </div>
            </div>

            {/* Box B: Interactive Email Monitor / Virtual Mailbox widget */}
            <div className="bg-slate-900 rounded-3xl border border-slate-850 p-5 md:p-6 shadow-xl text-slate-300 relative overflow-hidden text-left">
              <div className="absolute top-0 right-0 w-32 h-32 bg-slate-800 rounded-full mix-blend-multiply opacity-5 rotate-12"></div>
              
              <div className="border-b border-slate-805 pb-3 flex items-center justify-between font-mono">
                <div className="flex items-center gap-2">
                  <Mail className="h-5 w-5 text-indigo-400 animate-bounce" />
                  <h4 className="text-xs font-bold text-slate-100 uppercase tracking-widest">虚拟考籍邮件通知实时反馈</h4>
                </div>
                <span className="flex items-center gap-1.5 text-[9px] bg-slate-850 px-2 py-0.5 rounded-full border border-slate-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                  代理中
                </span>
              </div>

              <div className="py-4 space-y-4">
                <p className="text-xs text-slate-400 leading-relaxed font-light">
                  由于我们在 AI Studio 沙箱环境运行，此控制台代理了您输入的考生电子邮箱信息，当发送模拟验证码时，系统所发送的真实邮件明文会立刻于下方显示：
                </p>

                {regSentCode ? (
                  <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 space-y-3 font-mono text-xs">
                    <div className="border-b border-slate-850 pb-2 flex justify-between items-center">
                      <span className="text-[10px] text-slate-500 font-bold">【2FA 安全密信收到】</span>
                      <span className="text-[10px] text-indigo-400 font-bold animate-pulse">● 刚刚</span>
                    </div>
                    <div className="space-y-1 text-[11px] text-slate-400 font-sans">
                      <p>• 发信主体：考评统部委教考局（noreply）</p>
                      <p>• 收信邮箱：{regEmail}</p>
                      <p className="text-[12px] font-bold text-slate-200 mt-2 leading-relaxed">
                        您的国家高等考籍安全注册一次性验证凭证为： <span className="bg-indigo-950 text-indigo-350 px-2.5 py-0.5 rounded border border-indigo-900 font-mono font-black select-all text-sm">{regSentCode}</span>。请在验证窗口填入。
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setRegCodeInput(regSentCode);
                        alert('已填入4位验证码！');
                      }}
                      className="w-full bg-indigo-900/60 hover:bg-indigo-800/80 text-indigo-200 text-[10px] py-1.5 rounded-lg border border-indigo-700 font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                    >
                      一键复制并自动填入 ⚡
                    </button>
                  </div>
                ) : (
                  <div className="bg-slate-950/40 p-6 rounded-2xl border border-dashed border-slate-800 text-center text-slate-500 space-y-2">
                    <Mail className="h-8 w-8 mx-auto stroke-1" />
                    <p className="text-[11px]">收件箱为空。请在注册表单中输入邮箱并点击发送。</p>
                  </div>
                )}
              </div>

              <div className="border-t border-slate-800/80 pt-3 flex items-center justify-between text-[10px] text-slate-500 font-mono font-light">
                <span>教育云服务中继代理</span>
                <span>加密通道 SSL/TLS</span>
              </div>
            </div>

          </aside>

        </main>

        <footer className="bg-slate-950 text-slate-400 py-6 text-center border-t border-slate-900/50 font-sans text-[11px] leading-5 w-full">
          <p>© 2026 QuizMaster 试务编管云系统 · 内设模拟 SMTP/IMAP 中转网口协议</p>
          <p className="text-slate-600 mt-1 font-mono">本品搭载沙盒自校验技术，符合 React 19 / Tailwind 4 设计工艺准则</p>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 relative flex flex-col font-sans">
      
      {/* Dynamic Alert Toasts / Avatar warning details */}
      {avatarWarning && (
        <div className="bg-amber-500 border-b border-amber-600 text-white px-4 py-3 shadow-lg flex items-center justify-between z-50 sticky top-0 animate-bounce">
          <div className="flex items-center gap-3 max-w-4xl mx-auto w-full">
            <AlertTriangle className="h-6 w-6 shrink-0 text-white" />
            <p className="text-sm font-semibold tracking-wide leading-relaxed">
              {avatarWarning}
            </p>
          </div>
          <button onClick={() => setAvatarWarning(null)} className="ml-4 p-1 hover:bg-white/20 rounded-full transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Primary Navigation Shell */}
      <nav id="sidemenu" className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40 no-print">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="flex justify-between items-center h-16">
            
            {/* Logo area */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/30">
                <School className="h-6 w-6 text-white" />
              </div>
              <div>
                <span className="font-bold text-lg font-display tracking-wide block">QuizMaster 考评通</span>
                <span className="text-xs text-slate-400 block -mt-1 font-mono">在线报考及编座鉴定系统 v2.5</span>
              </div>
            </div>

            {/* Selector of roles */}
            <div className="flex items-center gap-2 bg-slate-800 p-1 rounded-xl">
              <button
                id="tab-role-student"
                onClick={() => setViewRole('student')}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  viewRole === 'student'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                <User className="h-4 w-4" />
                学生报名端
              </button>
              <button
                id="tab-role-admin"
                onClick={() => setViewRole('admin')}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  viewRole === 'admin'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                <Settings className="h-4 w-4" />
                后台管理端
              </button>
            </div>

            {/* Account Selector helper */}
            <div className="hidden lg:flex items-center gap-3">
              {viewRole === 'student' && (
                <div className="flex items-center gap-2 bg-slate-800 px-3 py-1 rounded-xl border border-slate-700">
                  <span className="text-xs text-slate-400">模拟切换学生:</span>
                  <select
                    className="bg-transparent border-none text-xs text-white focus:ring-0 font-medium cursor-pointer"
                    value={activeStudentId}
                    onChange={(e) => handleStudentSwitch(e.target.value)}
                  >
                    {students.map(st => (
                      <option key={st.id} value={st.id} className="text-slate-900 font-sans">
                        {st.name} ({st.class} · {st.avatar ? '已配头像' : '缺头像'})
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <button
                onClick={handleResetSystemDemo}
                className="hover:bg-slate-800 text-slate-400 hover:text-red-400 p-2 rounded-xl transition-all border border-slate-800 hover:border-slate-700 flex items-center gap-1.5 text-xs font-mono cursor-pointer"
                title="还原预设模拟数据"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                重置系统
              </button>
              <button
                onClick={handleLogout}
                className="hover:bg-red-950 text-slate-300 hover:text-red-400 p-2 rounded-xl transition-all border border-slate-800 hover:border-red-900 flex items-center gap-1.5 text-xs font-mono font-bold cursor-pointer"
                title="安全安全登出系统"
              >
                <LogIn className="h-3.5 w-3.5 rotate-180" />
                退出登录
              </button>
            </div>

          </div>
        </div>
      </nav>

      {/* Main Body */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 lg:px-6 py-6 md:py-8 no-print">
        
        {/* Role: Student Interface */}
        {viewRole === 'student' && (
          <div className="space-y-6">
            
            {/* Upper profile quick badge / alerts header */}
            {activeStudent && (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row w-full md:w-auto">
                  
                  {/* Photo area with alert */}
                  <div className="relative group">
                    <div className="w-20 h-20 rounded-full bg-slate-100 border-2 border-indigo-100 overflow-hidden shrink-0 flex items-center justify-center shadow-inner relative">
                      {activeStudent.avatar ? (
                        <img
                          src={activeStudent.avatar}
                          alt="Candidate photograph"
                          className="w-full h-full object-cover origin-center transition-transform duration-150"
                          style={{
                            transform: `scale(${activeStudent.cropZoom || 1}) translate(${activeStudent.cropX || 0}%, ${activeStudent.cropY || 0}%) rotate(${activeStudent.cropRotate || 0}deg)`
                          }}
                        />
                      ) : (
                        <div className="text-slate-400 flex flex-col items-center justify-center p-1">
                          <User className="h-8 w-8" />
                          <span className="text-[10px] text-red-500 font-bold">缺头像</span>
                        </div>
                      )}
                    </div>
                    {/* Floating checkbadge */}
                    <span className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-white border-2 border-white shadow ${
                      activeStudent.avatar ? 'bg-emerald-500' : 'bg-rose-500'
                    }`}>
                      {activeStudent.avatar ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 justify-center md:justify-start">
                      <h2 className="text-xl font-bold text-slate-800">{activeStudent.name}</h2>
                      <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded text-xs font-bold leading-5 font-mono">
                        {activeStudent.gender === 'male' ? '男生' : '女生'}
                      </span>
                    </div>
                    <p className="text-slate-500 text-sm mt-1 flex flex-wrap justify-center md:justify-start items-center gap-x-3 gap-y-1">
                      <span>年级: <strong>{activeStudent.grade || '--'}</strong></span>
                      <span className="text-slate-300">|</span>
                      <span>所在班级: <strong>{activeStudent.class || '--'}</strong></span>
                      <span className="text-slate-300">|</span>
                      <span className="font-mono">身份证学号: {activeStudent.id}</span>
                    </p>
                    
                    {!activeStudent.avatar && (
                      <div className="mt-2 text-rose-500 text-xs font-semibold flex items-center gap-1.5 justify-center md:justify-start">
                        <AlertTriangle className="h-4 w-4" />
                        由于系统缺您的证件照片，您报考成功后将被限制生成及打印准考证。
                      </div>
                    )}
                  </div>
                </div>

                {/* Switch switcher tab elements */}
                <div className="flex flex-wrap items-center gap-2 bg-slate-100 p-1 rounded-xl shrink-0 w-full md:w-auto">
                  <button
                    onClick={() => { setStudentTab('exams'); setAvatarWarning(null); }}
                    className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                      studentTab === 'exams'
                        ? 'bg-white text-indigo-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    考试报名大厅 (
                    {exams.length}
                    )
                  </button>
                  <button
                    onClick={() => { setStudentTab('tickets'); setAvatarWarning(null); }}
                    className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                      studentTab === 'tickets'
                        ? 'bg-white text-indigo-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    准考凭证与成绩
                  </button>
                  <button
                    onClick={() => { setStudentTab('profile'); setAvatarWarning(null); }}
                    className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                      studentTab === 'profile'
                        ? 'bg-white text-indigo-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    基础学籍档案
                  </button>
                </div>
              </div>
            )}

            {/* Sub views */}
            {studentTab === 'exams' && (
              <div className="space-y-6">
                
                {/* Search in exam bar */}
                <div className="flex justify-between items-center flex-wrap gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">当前可报考的考试项目</h3>
                    <p className="text-slate-500 text-xs">每个考试实例独立配置考位容量限制与专属电子证书合格线</p>
                  </div>
                  <div className="relative">
                    <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      className="pl-9 pr-4 py-2 border border-slate-200 bg-white rounded-xl text-sm focus:ring-2 focus:ring-indigo-100 focus:outline-none w-64"
                      placeholder="搜索考试项目..."
                      value={examSearch}
                      onChange={(e) => setExamSearch(e.target.value)}
                    />
                  </div>
                </div>

                {/* Exam Lists Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {exams
                    .filter(ex => ex.name.toLowerCase().includes(examSearch.toLowerCase()))
                    .map(exam => {
                      const signupCount = registrations.filter(r => r.examId === exam.id).length;
                      const hasSigned = registrations.some(r => r.examId === exam.id && r.studentId === activeStudentId);
                      const isFull = signupCount >= exam.enrollmentLimit;

                      return (
                        <div key={exam.id} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-all flex flex-col relative overflow-hidden group">
                          
                          {/* Banner tags of statuses */}
                          <div className="absolute top-0 right-0">
                            {hasSigned ? (
                              <span className="bg-indigo-600 text-white font-semibold text-[10px] tracking-widest uppercase px-3 py-1 rounded-bl-xl shadow-sm inline-block">已报名</span>
                            ) : isFull ? (
                              <span className="bg-red-500 text-white font-semibold text-[10px] tracking-widest px-3 py-1 rounded-bl-xl shadow-sm inline-block">已抢满</span>
                            ) : (
                              <span className="bg-emerald-500 text-white font-semibold text-[10px] tracking-widest px-3 py-1 rounded-bl-xl shadow-sm inline-block">火热报名中</span>
                            )}
                          </div>

                          <div className="pt-2 flex-grow">
                            <h4 className="font-bold text-slate-800 text-base group-hover:text-indigo-600 transition-colors line-clamp-2 pr-12">
                              {exam.name}
                            </h4>
                            
                            <p className="text-slate-400 font-mono text-[11px] mt-1.5 flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              考试时间周期: {exam.startDate} 至 {exam.endDate}
                            </p>

                            <div className="my-4 border-t border-b border-slate-100 py-3 space-y-2">
                              <span className="text-xs text-slate-500 font-bold block mb-1">包含考核科目：</span>
                              {exam.subjects.map((sub, i) => (
                                <div key={i} className="flex justify-between items-center bg-slate-50 px-2.5 py-1.5 rounded-lg text-xs">
                                  <span className="text-slate-700 font-semibold">{sub.name}</span>
                                  <span className="text-slate-400 tracking-tighter">
                                    {sub.date} ({sub.startTime}-{sub.endTime})
                                  </span>
                                </div>
                              ))}
                            </div>

                            {/* Limits progress */}
                            <div className="space-y-1 mt-auto">
                              <div className="flex justify-between text-xs font-medium">
                                <span className="text-slate-500">已报名进度:</span>
                                <span className="font-mono text-slate-700">
                                  {signupCount} / {exam.enrollmentLimit} 人
                                </span>
                              </div>
                              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${
                                    isFull ? 'bg-red-500' : 'bg-indigo-600'
                                  }`}
                                  style={{ width: `${Math.min(100, (signupCount / exam.enrollmentLimit) * 100)}%` }}
                                ></div>
                              </div>
                            </div>

                            <p className="text-xs text-slate-500 mt-3 p-2 bg-slate-50 rounded-lg line-clamp-2 italic">
                              <strong>温馨提示：</strong>
                              {exam.notice || '未特别说明。'}
                            </p>
                          </div>

                          {/* Button trigger */}
                          <div className="mt-5 pt-3 border-t border-slate-100">
                            {hasSigned ? (
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-indigo-600 font-bold flex items-center gap-1">
                                  <CheckCircle2 className="h-4 w-4" /> Already Enrolled
                                </span>
                                <button
                                  onClick={() => {
                                    const reg = registrations.find(r => r.studentId === activeStudentId && r.examId === exam.id);
                                    if (reg) handleCancelEnroll(reg.id);
                                  }}
                                  className="text-xs text-red-500 hover:text-white hover:bg-red-500 border border-slate-200 px-3 py-1 rounded-lg transition-all"
                                >
                                  退报
                                </button>
                              </div>
                            ) : (
                              <button
                                disabled={isFull}
                                onClick={() => handleEnrollExam(exam.id)}
                                className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 ${
                                  isFull
                                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                    : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm shadow-indigo-100'
                                }`}
                              >
                                {isFull ? '报考名额已抢满' : '立即报名报考'}
                              </button>
                            )}
                          </div>

                        </div>
                      );
                    })}
                </div>

              </div>
            )}

            {/* Tab: Tickets and score printings */}
            {studentTab === 'tickets' && (
              <div className="space-y-6">
                
                <div>
                  <h3 className="text-lg font-bold text-slate-800">已报名的考试管理</h3>
                  <p className="text-slate-500 text-xs">查看您已报考的科目、准考证打印状态 以及 成绩和定制结业证书的生成情况</p>
                </div>

                {/* Table of active registrated status */}
                {registrations.filter(r => r.studentId === activeStudentId).length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500 space-y-3">
                    <ClipboardList className="h-12 w-12 text-slate-300 mx-auto" />
                    <p className="font-semibold text-slate-800">您当前还没有报考任何考试测评</p>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">请在【考试报名大厅】筛选并选择符合条件的学科测评点按“立即报名”开始您的考试流程。</p>
                    <button
                      className="px-4 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-bold"
                      onClick={() => setStudentTab('exams')}
                    >
                      前往大厅
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {registrations
                      .filter(reg => reg.studentId === activeStudentId)
                      .map(reg => {
                        const exam = exams.find(e => e.id === reg.examId);
                        if (!exam) return null;

                        const isAssigned = reg.roomName && reg.seatNumber;
                        const result = getExamResultStatus(reg, exam);

                        return (
                          <div key={reg.id} className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 md:p-6 space-y-4">
                            
                            {/* Card upper */}
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="font-mono text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded">
                                  报考表单ID: {reg.id}
                                </span>
                                <h4 className="font-bold text-slate-800 text-base mt-1 line-clamp-1">
                                  {exam.name}
                                </h4>
                              </div>
                              <span className={`text-[11px] font-bold px-2 py-1 rounded ${
                                isAssigned 
                                  ? 'bg-emerald-50 text-emerald-600' 
                                  : 'bg-amber-50 text-amber-600'
                              }`}>
                                {isAssigned ? '🎉 考场考位已编排' : '⏳ 考位正在编排'}
                              </span>
                            </div>

                            {/* Details parameters */}
                            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl text-xs">
                              <div>
                                <span className="text-slate-400 block mb-0.5">报名时间:</span>
                                <strong className="text-slate-700">{reg.registeredAt}</strong>
                              </div>
                              <div>
                                <span className="text-slate-400 block mb-0.5">座次编码:</span>
                                <strong className={`block ${isAssigned ? 'text-indigo-600' : 'text-slate-500'}`}>
                                  {isAssigned ? `${reg.roomName} · ${reg.seatNumber}` : '待管理员一键排座'}
                                </strong>
                              </div>
                            </div>

                            {/* Bottom panels (Ticket custom layout forming & score certificates query) */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                              
                              {/* Left Panel: Ticket Print */}
                              <div className="space-y-2 border-r border-slate-100 pr-0 md:pr-3">
                                <span className="text-slate-500 text-[11px] font-bold block">准考入场证明：</span>
                                <button
                                  onClick={() => triggerPrintTicket(reg)}
                                  className="w-full flex items-center justify-center gap-1 bg-white border border-slate-200 hover:border-slate-300 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-xs transition-all"
                                >
                                  <Printer className="h-4 w-4 text-slate-400" />
                                  自定义准考证预览
                                </button>
                                <span className="text-[10px] text-slate-400 block text-center">
                                  * 需配置头像才可点击打印准考证
                                </span>
                              </div>

                              {/* Right Panel: Scoring check and certificates */}
                              <div className="space-y-2">
                                <span className="text-slate-500 text-[11px] font-bold block">成绩与合格认证：</span>
                                {reg.isGraded ? (
                                  <div className="space-y-1.5">
                                    <div className="flex items-center justify-between bg-slate-100 p-2 rounded-lg text-xs">
                                      <span className="font-bold text-slate-700">总成绩详情:</span>
                                      <div className="space-y-0.5 text-right font-mono">
                                        {Object.entries(reg.scores).map(([name, val]) => (
                                          <div key={name}>
                                            <span className="text-slate-500">{name}:</span>{' '}
                                            <strong className={val >= (exam.subjects.find(s => s.name === name)?.passScore || 60) ? 'text-emerald-600' : 'text-rose-500'}>
                                              {val}分
                                            </strong>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                    
                                    {/* Passed vs Fail toggle */}
                                    {result.isPassed ? (
                                      <button
                                        onClick={() => triggerPrintCertificate(reg)}
                                        className="w-full flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white py-1.5 rounded-xl text-xs font-extrabold shadow-sm transition-all animate-pulse"
                                      >
                                        <Award className="h-4 w-4" />
                                        🏆 获奖/结业合格证
                                      </button>
                                    ) : (
                                      <div className="text-[11px] bg-rose-50 text-rose-500 p-2 rounded text-center font-semibold">
                                        成绩部分科目低于合格线 暂不授证
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <div className="bg-slate-100 rounded-lg p-2.5 text-center">
                                    <span className="text-[11px] text-slate-500 block leading-tight">
                                      考试尚未开始或阅卷评分中
                                    </span>
                                    <span className="text-[10px] text-slate-400 block mt-0.5">
                                      (可在后台一键录入模考成绩)
                                    </span>
                                  </div>
                                )}
                              </div>

                            </div>

                          </div>
                        );
                      })}
                  </div>
                )}

              </div>
            )}

            {/* Profile setup views */}
            {studentTab === 'profile' && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
                
                {/* Left Form: Edit Profile (7 cols) */}
                <form className="lg:col-span-7 p-6 md:p-8 space-y-6" onSubmit={handleUpdateProfile}>
                  <div className="flex items-center gap-2 border-b border-slate-150 pb-4">
                    <FileText className="h-5 w-5 text-indigo-600" />
                    <h3 className="text-lg font-bold text-slate-800">填写个人报考学籍档案</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600">你的姓名 <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="请输入姓名"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600">性别 <span className="text-red-500">*</span></label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setEditGender('male')}
                          className={`py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                            editGender === 'male'
                              ? 'bg-indigo-50 border-indigo-400 text-indigo-700 font-bold'
                              : 'bg-white border-slate-200 text-slate-600'
                          }`}
                        >
                          男生
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditGender('female')}
                          className={`py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                            editGender === 'female'
                              ? 'bg-indigo-50 border-indigo-400 text-indigo-700 font-bold'
                              : 'bg-white border-slate-200 text-slate-600'
                          }`}
                        >
                          女生
                        </button>
                      </div>
                    </div>

                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600">年级 <span className="text-red-500">*</span></label>
                      <select
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                        value={editGrade}
                        onChange={(e) => setEditGrade(e.target.value)}
                      >
                        <option value="2022级">2022级</option>
                        <option value="2023级">2023级</option>
                        <option value="2024级">2024级</option>
                        <option value="2025级">2025级</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600">班级/专业班号 <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                        value={editClass}
                        onChange={(e) => setEditClass(e.target.value)}
                        placeholder="例如: 计算机3班"
                        required
                      />
                    </div>

                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-600">联系电话/手机号</label>
                      <input
                        type="tel"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        placeholder="请输入您的11位手机号码"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs sm:text-sm font-bold tracking-widest transition-all shadow-md"
                  >
                    保存基本报考档案资料
                  </button>

                </form>

                {/* Right Panel: Smart photo upload panel & Interactive Passport Cropper */}
                <div className="lg:col-span-5 bg-slate-50 border-t lg:border-t-0 lg:border-l border-slate-200 p-6 md:p-8 space-y-6">
                  
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-800 text-base">证件照片快捷上报 & 智能裁剪</h4>
                    <p className="text-slate-500 text-xs leading-relaxed">
                      准考证及合格证生成时将嵌入头像。上传或选择照片后，系统支持自动识别偏心或微调，请将面部框选至正中心。
                    </p>
                  </div>

                  {/* Passport Visual Cropper Guideline Workspace */}
                  <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs space-y-4">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        1寸标准免冠证件照规格 (3:4 比例)
                      </span>
                      
                      {/* Viewport Frame with Oval Guidelines */}
                      <div className="w-28 h-36 bg-slate-100 border-2 border-indigo-200 overflow-hidden relative flex items-center justify-center shadow-inner rounded-md group">
                        {editAvatar ? (
                          <>
                            <img
                              src={editAvatar}
                              alt="Identity Cropping Workspace"
                              className="w-full h-full object-cover origin-center transition-all duration-75"
                              style={{
                                transform: `scale(${editZoom}) translate(${editCropX}%, ${editCropY}%) rotate(${editRotate}deg)`
                              }}
                            />
                            
                            {/* Visual Alignment Overlay Grid */}
                            <div className="absolute inset-0 pointer-events-none border border-indigo-500/20 flex flex-col justify-between">
                              <div className="absolute inset-x-3 inset-y-4 border border-dashed border-indigo-500/30 rounded-full flex items-center justify-center">
                                <div className="w-full h-[1px] bg-indigo-500/10"></div>
                              </div>
                              <div className="h-1/3 border-b border-indigo-500/10 w-full"></div>
                              <div className="h-1/3 border-b border-indigo-500/10 w-full"></div>
                            </div>
                            <span className="absolute bottom-1 bg-indigo-950/70 text-[9px] text-white px-1.5 py-0.5 rounded font-mono font-black scale-90">
                              {editZoom.toFixed(2)}x
                            </span>
                          </>
                        ) : (
                          <div className="text-slate-350 flex flex-col items-center justify-center text-center p-3">
                            <User className="h-10 w-10 text-slate-300 mb-1" />
                            <span className="text-[10px] leading-tight block">请先选择下方<br />推荐近照或上传</span>
                          </div>
                        )}
                      </div>
                      
                      <span className="text-[11px] font-bold transition-colors">
                        {editAvatar ? '🟢 证件照片已被就位 (在下方微调对齐)' : '🔴 用户照片待提交'}
                      </span>
                    </div>

                    {/* Cropping Sliders Controls */}
                    {editAvatar && (
                      <div className="space-y-3 pt-3 border-t border-slate-100 text-xs">
                        <div className="flex items-center justify-between font-medium">
                          <span className="text-slate-500 font-semibold flex items-center gap-1">
                            🚀 自动智能人脸识别：
                          </span>
                          <button
                            type="button"
                            onClick={triggerAutoFaceCrop}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[10px] px-2.5 py-1 rounded-md transition-all shadow-xs flex items-center gap-1 active:scale-95 animate-pulse"
                          >
                            <Sparkles className="h-3 w-3" /> 一键自动对齐裁剪
                          </button>
                        </div>
                        
                        {/* Zoom Slider */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px]">
                            <span className="text-slate-500 font-semibold">人像尺寸缩放:</span>
                            <span className="font-mono text-indigo-600 font-bold">{editZoom.toFixed(2)}x</span>
                          </div>
                          <input
                            type="range"
                            min="1"
                            max="3"
                            step="0.05"
                            className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                            value={editZoom}
                            onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
                          />
                        </div>

                        {/* Rotate Slider */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px]">
                            <span className="text-slate-500 font-semibold">旋转倾斜微调:</span>
                            <span className="font-mono text-indigo-600 font-bold">{editRotate}°</span>
                          </div>
                          <input
                            type="range"
                            min="-90"
                            max="90"
                            step="1"
                            className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                            value={editRotate}
                            onChange={(e) => handleRotateChange(parseInt(e.target.value))}
                          />
                        </div>

                        {/* Offset Controls */}
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <div className="flex justify-between text-[10px]">
                              <span className="text-slate-500">左右平移:</span>
                              <span className="font-mono text-slate-700">{editCropX}%</span>
                            </div>
                            <input
                              type="range"
                              min="-100"
                              max="100"
                              step="1"
                              className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                              value={editCropX}
                              onChange={(e) => handleCropXChange(parseInt(e.target.value))}
                            />
                          </div>

                          <div className="space-y-1">
                            <div className="flex justify-between text-[10px]">
                              <span className="text-slate-500">上下平移:</span>
                              <span className="font-mono text-slate-700">{editCropY}%</span>
                            </div>
                            <input
                              type="range"
                              min="-100"
                              max="100"
                              step="1"
                              className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                              value={editCropY}
                              onChange={(e) => handleCropYChange(parseInt(e.target.value))}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Predefined mock avatars carousel picker */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-slate-600 block">选项一：免上传一键预设学生免冠近照头像：</span>
                    <div className="flex items-center gap-2 overflow-x-auto py-1">
                      {MOCK_AVATARS.map((url, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleQuickAvatarPick(url)}
                          className={`w-12 h-12 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${
                            editAvatar === url ? 'border-indigo-600 scale-105 shadow-sm' : 'border-transparent hover:border-slate-300'
                          }`}
                        >
                          <img src={url} alt={`Preset candidate option ${idx}`} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Advanced native browser file uploader */}
                  <div className="space-y-2 pt-2 border-t border-slate-200">
                    <span className="text-xs font-bold text-slate-600 block">选项二：上传您的证件照片文件：</span>
                    <div className="relative border border-dashed border-slate-300 hover:border-indigo-400 rounded-xl bg-white p-4 text-center cursor-pointer group transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleNativeAvatarUpload}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                      <Upload className="h-5 w-5 text-slate-400 group-hover:text-indigo-600 mx-auto mb-1" />
                      <span className="text-xs font-bold text-slate-700 block">选择本地高清证件图</span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">JPEG / PNG 将自动保存压缩</span>
                    </div>
                  </div>

                </div>

              </div>
            )}

          </div>
        )}

        {/* Role: Backend Administration Hub */}
        {viewRole === 'admin' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left controller tabbar panels (3 cols) */}
            <aside className="lg:col-span-3 space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200/85 p-4 shadow-sm space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-2 block mb-2">主控菜单集</span>
                
                <button
                  id="tab-admin-exams"
                  onClick={() => setAdminTab('exams')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                    adminTab === 'exams'
                      ? 'bg-indigo-50 text-indigo-700 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <ClipboardList className="h-4 w-4 shrink-0" />
                  新建与批设多次考试
                </button>
                <button
                  id="tab-admin-rooms"
                  onClick={() => setAdminTab('rooms')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                    adminTab === 'rooms'
                      ? 'bg-indigo-50 text-indigo-700 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <School className="h-4 w-4 shrink-0" />
                  考点考场备置 (
                  {rooms.length}
                  )
                </button>
                <button
                  id="tab-admin-seats"
                  onClick={() => setAdminTab('seats')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                    adminTab === 'seats'
                      ? 'bg-indigo-50 text-indigo-700 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Sliders className="h-4 w-4 shrink-0" />
                  考位一键自动排座
                </button>
                <button
                  id="tab-admin-grades"
                  onClick={() => setAdminTab('grades')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                    adminTab === 'grades'
                      ? 'bg-indigo-50 text-indigo-700 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Award className="h-4 w-4 shrink-0" />
                  模拟线下评分录入
                </button>
              </div>

              {/* Tips block */}
              <div className="bg-slate-100 p-4 rounded-2xl text-xs space-y-2 leading-relaxed text-slate-500">
                <p className="font-bold text-slate-705">💡 演示/测试流程小技巧：</p>
                <p>1. 您可以在 <strong>【新建与批设多次考试】</strong> 中新增一门自定义的考试周期。</p>
                <p>2. 切回 <strong>【学生端】</strong>，任选一个模拟学生直接报考此考试项目。</p>
                <p>3. 管理后台 <strong>【一键自动排座】</strong> 会将报考学生自动循环编入您配置的可选考室中。</p>
                <p>4. 进 <strong>【线下评分录入】</strong> 可以一键注入或手动填写学生成绩，学生端便能立马获取合格证。</p>
              </div>
            </aside>

            {/* Right main view content (9 cols) */}
            <div className="lg:col-span-9 space-y-6">
              
              {/* Board A: Multiple Exams Builder */}
              {adminTab === 'exams' && (
                <div className="space-y-6">
                  
                  {/* Active List of Created Exams with custom counts */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm">
                    <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
                      <BookmarkCheck className="h-5 w-5 text-indigo-600" />
                      当前活跃的统考实例 ({exams.length})
                    </h3>

                    <div className="overflow-x-auto border border-slate-150 rounded-xl">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead className="bg-slate-50 border-b border-slate-150 font-bold text-slate-600">
                          <tr>
                            <th className="p-3">考试名称</th>
                            <th className="p-3">科目配置</th>
                            <th className="p-3">报名席位</th>
                            <th className="p-3">合格证书标志</th>
                            <th className="p-3 text-right">管理操作</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {exams.map(ex => {
                            const registered = registrations.filter(r => r.examId === ex.id);
                            return (
                              <tr key={ex.id} className="hover:bg-slate-50/80 transition-colors">
                                <td className="p-3 font-semibold text-slate-800">
                                  {ex.name}
                                </td>
                                <td className="p-3 space-y-0.5">
                                  {ex.subjects.map((sub, i) => (
                                    <span key={i} className="inline-block bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[10px] mr-1 mb-1 font-sans">
                                      {sub.name} (及格:{sub.passScore}分)
                                    </span>
                                  ))}
                                </td>
                                <td className="p-3">
                                  <span className="font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                                    已报：{registered.length} / {ex.enrollmentLimit}人
                                  </span>
                                </td>
                                <td className="p-3">
                                  <span className="font-semibold text-slate-600 block leading-tight">{ex.certificateConfig.title}</span>
                                  <span className="text-[10px] text-slate-400 block">{ex.certificateConfig.orgName}</span>
                                </td>
                                <td className="p-3 text-right">
                                  <button
                                    onClick={() => {
                                      if (confirm(`确定要移除考试项目 “${ex.name}” 吗？这将同时清理其相关的学生注册与成绩信息。`)) {
                                        const cleanExams = exams.filter(e => e.id !== ex.id);
                                        const cleanRegs = registrations.filter(r => r.examId !== ex.id);
                                        setExams(cleanExams);
                                        setRegistrations(cleanRegs);
                                        triggerSave(cleanExams, students, rooms, cleanRegs, activeStudentId);
                                      }
                                    }}
                                    className="p-1 text-slate-400 hover:text-red-500 rounded transition-colors inline-flex justify-center items-center"
                                    title="删除该考试"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Creator Form */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6 shadow-sm">
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-5">
                      <Plus className="h-5 w-5 text-indigo-600" />
                      <div>
                        <h3 className="text-base font-bold text-slate-800">新建/编纂考试实例模型</h3>
                        <p className="text-slate-500 text-xs mt-0.5">支持为新一轮考核独立拟定报名指标、警告通报及结业电子证明内容</p>
                      </div>
                    </div>

                    <form onSubmit={handleCreateExam} className="space-y-6">
                      
                      {/* Grid 1 */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-1 col-span-2">
                          <label className="text-xs font-bold text-slate-600">考试标题名称 <span className="text-red-500">*</span></label>
                          <input
                            type="text"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs md:text-sm focus:border-indigo-500 focus:outline-none"
                            placeholder="如：2026年第二季网络系统实操作战评级"
                            value={newExamName}
                            onChange={(e) => setNewExamName(e.target.value)}
                            required
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-600">报名人数名额极限 <span className="text-red-500">*</span></label>
                          <input
                            type="number"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs md:text-sm focus:border-indigo-500 focus:outline-none font-mono"
                            value={newExamLimit}
                            onChange={(e) => setNewExamLimit(Number(e.target.value))}
                            min="1"
                            required
                          />
                        </div>
                      </div>

                      {/* Grid 2 */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-600">报名/考试开始日期</label>
                          <input
                            type="date"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs md:text-sm focus:border-indigo-500 focus:outline-none font-sans"
                            value={newExamStart}
                            onChange={(e) => setNewExamStart(e.target.value)}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-600">考试截至结束日期</label>
                          <input
                            type="date"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs md:text-sm focus:border-indigo-500 focus:outline-none font-sans"
                            value={newExamEnd}
                            onChange={(e) => setNewExamEnd(e.target.value)}
                          />
                        </div>
                      </div>

                      {/* Warm Notice block */}
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600">考场须知与通告温馨提示</label>
                        <textarea
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs md:text-sm focus:border-indigo-500 focus:outline-none"
                          rows={2}
                          value={newExamNotice}
                          onChange={(e) => setNewExamNotice(e.target.value)}
                          placeholder="考生在考前能够在其个人端查阅到此项具体考后或进场指示。"
                        />
                      </div>

                      {/* Subject sub fields */}
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
                        <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                          <span className="text-xs font-bold text-slate-700">添加统考对应科目明细：</span>
                          <span className="text-[10px] text-slate-400">一门考试通常可设立多场科目。</span>
                        </div>

                        {/* Row with inputs for adding subject */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-2 text-xs">
                          <input
                            type="text"
                            placeholder="科目名称 (如：物理实验)"
                            className="bg-white border rounded p-2 focus:outline-none focus:border-indigo-500 col-span-2"
                            value={subName}
                            onChange={(e) => setSubName(e.target.value)}
                          />
                          <input
                            type="date"
                            className="bg-white border rounded p-2 focus:outline-none focus:border-indigo-500"
                            value={subDate}
                            onChange={(e) => setSubDate(e.target.value)}
                          />
                          <div className="flex gap-1">
                            <input
                              type="text"
                              placeholder="开始 (08:30)"
                              className="bg-white border rounded p-2 focus:outline-none focus:border-indigo-500 w-1/2 text-center"
                              value={subStart}
                              onChange={(e) => setSubStart(e.target.value)}
                            />
                            <input
                              type="text"
                              placeholder="结束 (11:30)"
                              className="bg-white border rounded p-2 focus:outline-none focus:border-indigo-500 w-1/2 text-center"
                              value={subEnd}
                              onChange={(e) => setSubEnd(e.target.value)}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-2 text-xs pt-1">
                          <div className="flex items-center gap-2 col-span-2">
                            <span className="text-slate-500 text-[11px] shrink-0">满分：</span>
                            <input
                              type="number"
                              className="bg-white border rounded p-1.5 focus:outline-none w-16 text-center"
                              value={subFull}
                              onChange={(e) => setSubFull(Number(e.target.value))}
                            />
                            <span className="text-slate-500 text-[11px] shrink-0 pl-2">合格线及格分：</span>
                            <input
                              type="number"
                              className="bg-white border rounded p-1.5 focus:outline-none w-16 text-center text-red-600 font-bold"
                              value={subPass}
                              onChange={(e) => setSubPass(Number(e.target.value))}
                            />
                          </div>
                          
                          <button
                            type="button"
                            onClick={addSubjectRow}
                            className="md:col-start-4 w-full bg-slate-800 hover:bg-slate-900 text-white font-semibold py-1.5 px-3 rounded text-[11px] transition-all flex items-center justify-center gap-1"
                          >
                            <Plus className="h-3 w-3" /> 添加该考核科目
                          </button>
                        </div>

                        {/* List of subjects currently added */}
                        <div className="space-y-1.5">
                          {newExamSubjects.map((sub, idx) => (
                            <div key={idx} className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-slate-200 text-xs">
                              <div>
                                <span className="font-bold text-slate-800 font-sans">{sub.name}</span>
                                <span className="text-slate-500 font-mono text-[11px] pl-3">
                                  时间：{sub.date} ({sub.startTime} - {sub.endTime})
                                </span>
                              </div>
                              <div className="flex items-center gap-4">
                                <span className="text-[11px] text-slate-500 font-mono">
                                  满分：{sub.fullScore}分 | 及格：<strong className="text-emerald-600">{sub.passScore}分</strong>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => removeSubjectRow(idx)}
                                  className="text-slate-400 hover:text-red-500 transition-colors p-0.5"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>

                      </div>

                      {/* Certificates setup configurations */}
                      <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100/80 space-y-4">
                        <div className="flex items-center gap-1.5 border-b border-indigo-100 pb-2">
                          <Award className="h-4.5 w-4.5 text-indigo-600" />
                          <span className="text-xs font-bold text-indigo-800">定制合格/结业证书基本属性：</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[11px] text-slate-500 font-bold block">合格证书正面名称</label>
                            <input
                              type="text"
                              className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 font-display"
                              value={newCertTitle}
                              onChange={(e) => setNewCertTitle(e.target.value)}
                            />
                          </div>
                          <div className="space-y-1 font-mono">
                            <label className="text-[11px] text-slate-500 font-bold block">签发/评鉴主体机构</label>
                            <input
                              type="text"
                              className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
                              value={newCertOrg}
                              onChange={(e) => setNewCertOrg(e.target.value)}
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] text-slate-500 font-bold block">合格证核心通告文字内容模板：</label>
                          <textarea
                            className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs text-slate-700 focus:outline-none focus:border-indigo-500"
                            rows={2}
                            value={newCertText}
                            onChange={(e) => setNewCertText(e.target.value)}
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                          <div className="space-y-1">
                            <label className="text-[11px] text-slate-500 font-bold block">盖章名称(文字细节：如“数理阅卷委员会”)</label>
                            <input
                              type="text"
                              className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs text-slate-850 focus:outline-none focus:border-indigo-500"
                              value={newCertStamp}
                              onChange={(e) => setNewCertStamp(e.target.value)}
                            />
                          </div>
                          
                          <div className="space-y-1">
                            <label className="text-[11px] text-slate-500 font-bold block">合格证结业证排版主题</label>
                            <select
                              className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 font-sans font-bold"
                              value={newCertTheme}
                              onChange={(e) => setNewCertTheme(e.target.value as any)}
                            >
                              <option value="classic">🟡 经典尊耀帝国黄-双层花纹</option>
                              <option value="modern">🔵 极简科学酷蓝-冷色边缘</option>
                              <option value="chinese">🔴 中式瑞祥正红-回形边框</option>
                              <option value="charcoal">⚫ 奢华黑金风-耀金尊享</option>
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[11px] text-slate-500 font-bold block">印章印泥配色</label>
                            <select
                              className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 font-sans"
                              value={newCertStampColor}
                              onChange={(e) => setNewCertStampColor(e.target.value)}
                            >
                              <option value="#ef4444">🔴 经典朱砂红 (Standard Red)</option>
                              <option value="#ca8a04">🟡 皇家赤金墨 (Glitter Gold)</option>
                              <option value="#2563eb">🔵 考评防伪蓝 (Security Blue)</option>
                              <option value="#1e293b">⚫ 签发教务黑 (Ink Black)</option>
                            </select>
                          </div>
                        </div>

                        {/* Stamp and Watermark detailed customizations */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white/70 p-4 rounded-xl border border-indigo-100 text-xs">
                          
                          {/* Left: Stamp sliders */}
                          <div className="space-y-3">
                            <div className="flex justify-between items-center border-b border-indigo-50 pb-1.5">
                              <span className="font-bold text-slate-700 flex items-center gap-1">📍 印章物理微调 (印章盖印定位)</span>
                              <div className="flex items-center gap-1">
                                <input
                                  type="checkbox"
                                  id="has-stamp"
                                  checked={newCertHasStamp}
                                  onChange={(e) => setNewCertHasStamp(e.target.checked)}
                                  className="rounded text-indigo-600 h-3.5 w-3.5"
                                />
                                <label htmlFor="has-stamp" className="text-[10px] font-bold text-slate-600">加载红色印章</label>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                                <span>印章横向微调 (X偏移):</span>
                                <span className="font-bold text-indigo-600">{newCertStampX} px</span>
                              </div>
                              <input
                                type="range"
                                min="-100"
                                max="150"
                                value={newCertStampX}
                                onChange={(e) => setNewCertStampX(Number(e.target.value))}
                                className="w-full"
                              />
                            </div>

                            <div className="space-y-1">
                              <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                                <span>印章纵向位置 (Y偏移):</span>
                                <span className="font-bold text-indigo-600">{newCertStampY} px</span>
                              </div>
                              <input
                                type="range"
                                min="-120"
                                max="65"
                                value={newCertStampY}
                                onChange={(e) => setNewCertStampY(Number(e.target.value))}
                                className="w-full"
                              />
                            </div>

                            <div className="space-y-1">
                              <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                                <span>印章倾斜角度 (Rotate):</span>
                                <span className="font-bold text-indigo-600">{newCertStampRotate} 度</span>
                              </div>
                              <input
                                type="range"
                                min="-180"
                                max="180"
                                value={newCertStampRotate}
                                onChange={(e) => setNewCertStampRotate(Number(e.target.value))}
                                className="w-full"
                              />
                            </div>
                          </div>

                          {/* Right: Watermark details */}
                          <div className="space-y-3">
                            <div className="flex justify-between items-center border-b border-indigo-50 pb-1.5">
                              <span className="font-bold text-slate-700 flex items-center gap-1">🛡️ 防伪底纹水印配置 (防伪防盗用)</span>
                              <div className="flex items-center gap-1">
                                <input
                                  type="checkbox"
                                  id="has-watermark"
                                  checked={newCertHasWatermark}
                                  onChange={(e) => setNewCertHasWatermark(e.target.checked)}
                                  className="rounded text-indigo-600 h-3.5 w-3.5"
                                />
                                <label htmlFor="has-watermark" className="text-[10px] font-bold text-slate-600">加载背景水印</label>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[11px] text-slate-500 font-bold block">水印行平铺文本</label>
                              <input
                                type="text"
                                className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs"
                                value={newCertWatermarkText}
                                onChange={(e) => setNewCertWatermarkText(e.target.value)}
                                disabled={!newCertHasWatermark}
                                placeholder="如：OFFICIAL COGNITIVE"
                              />
                            </div>

                            <div className="space-y-1">
                              <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                                <span>水印底色占比透明度:</span>
                                <span className="font-bold text-indigo-600">{(newCertWatermarkOpacity * 100).toFixed(0)} %</span>
                              </div>
                              <input
                                type="range"
                                min="0.02"
                                max="0.4"
                                step="0.01"
                                value={newCertWatermarkOpacity}
                                onChange={(e) => setNewCertWatermarkOpacity(Number(e.target.value))}
                                disabled={!newCertHasWatermark}
                                className="w-full"
                              />
                            </div>
                          </div>
                        </div>

                      </div>

                      {/* Trigger submit */}
                      <button
                        type="submit"
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl text-xs sm:text-sm tracking-widest transition-all shadow-md shadow-indigo-100"
                      >
                        确认发布该场考试评测 (同步注入多次考试系统)
                      </button>

                    </form>
                  </div>

                </div>
              )}

              {/* Board B: Test Classroom Configurations */}
              {adminTab === 'rooms' && (
                <div className="space-y-6">
                  
                  {/* Creator */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6 shadow-sm">
                    <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-1.5">
                      <School className="h-5 w-5 text-indigo-600" />
                      部署与增设新考务教室
                    </h3>

                    <form onSubmit={handleCreateRoom} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600">考室名称代号</label>
                        <input
                          type="text"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs focus:ring-0 focus:outline-none text-slate-700"
                          placeholder="例如: 第四考场"
                          value={newRoomName}
                          onChange={(e) => setNewRoomName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-600">物理位置楼栋</label>
                        <input
                          type="text"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs focus:ring-0 focus:outline-none text-slate-700"
                          placeholder="例如: 实训楼B栋-204"
                          value={newRoomLocation}
                          onChange={(e) => setNewRoomLocation(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-1 font-mono">
                        <label className="text-xs font-bold text-slate-600">座位/机位可容纳人数上限</label>
                        <input
                          type="number"
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs focus:ring-0 focus:outline-none text-slate-700"
                          value={newRoomCapacity}
                          onChange={(e) => setNewRoomCapacity(Number(e.target.value))}
                          min="1"
                          required
                        />
                      </div>
                      <button
                        type="submit"
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 px-4 rounded-xl text-xs tracking-wider transition-all"
                      >
                        确认增设新教室
                      </button>
                    </form>
                  </div>

                  {/* Room Lists UI */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm">
                    <h3 className="text-base font-bold text-slate-800 mb-4 uppercase">当前已开设的机考教室 / 考区规模：</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {rooms.map(room => {
                        return (
                          <div key={room.id} className="relative group p-4 border border-slate-150 rounded-xl bg-slate-50 flex flex-col justify-between hover:border-indigo-200 hover:bg-white transition-all duration-300">
                            
                            <div className="space-y-1">
                              <div className="flex justify-between items-start">
                                <h4 className="font-bold text-slate-800 text-sm font-sans">{room.name}</h4>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (confirm(`确定要撤编 “${room.name}” 吗？\n警告：若当前正用于考生编座位，撤编考场会导致该考室已分配座次的学生失去座位。`)) {
                                      const filtered = rooms.filter(r => r.id !== room.id);
                                      setRooms(filtered);
                                      
                                      // Clear their registration room mappings
                                      const nextRegs = registrations.map(reg => {
                                        if (reg.roomName.startsWith(room.name)) {
                                          return { ...reg, roomName: '', seatNumber: '' };
                                        }
                                        return reg;
                                      });
                                      setRegistrations(nextRegs);
                                      triggerSave(exams, students, filtered, nextRegs, activeStudentId);
                                    }
                                  }}
                                  className="text-slate-300 hover:text-red-500 font-sans p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              </div>
                              <p className="text-slate-500 text-xs">物理区域：<strong>{room.location}</strong></p>
                            </div>

                            <div className="mt-4 pt-3 border-t border-slate-200/60 flex justify-between items-center text-xs">
                              <span className="text-slate-400">核定容纳荷载:</span>
                              <strong className="text-slate-700 font-mono text-xs">{room.capacity} 人位</strong>
                            </div>

                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>
              )}

              {/* Board C: Auto 座次编排 / Allocation Engine */}
              {adminTab === 'seats' && (
                <div className="space-y-6">
                  
                  {/* Select filters */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <h3 className="text-base font-bold text-slate-800">考场考试席位自动编排及自动分桌</h3>
                      <p className="text-slate-500 text-xs mt-0.5">选择对应考核，后台排考算法将自动遍历空闲座位进行不重复的座号落座</p>
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto shrink-0">
                      <select
                        className="bg-slate-50 border border-slate-200 hover:border-slate-300 p-2.5 rounded-xl text-xs text-slate-800 font-semibold focus:outline-none transition-all cursor-pointer w-full md:w-72"
                        value={adminExamFilter}
                        onChange={(e) => setAdminExamFilter(e.target.value)}
                      >
                        {exams.map(ex => (
                          <option key={ex.id} value={ex.id}>{ex.name}</option>
                        ))}
                      </select>
                      
                      <button
                        onClick={() => triggerSeatAssignment(adminExamFilter)}
                        className="shrink-0 bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1 text-xs font-bold py-2.5 px-4 rounded-xl shadow-md transition-all active:scale-95"
                      >
                        <Sliders className="h-4 w-4" />
                        一键自动编座
                      </button>
                    </div>
                  </div>

                  {/* Registered Lists in table details */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm space-y-4">
                    
                    <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                      <h4 className="text-sm font-bold text-slate-800">
                        当前已提报本考场的学生名单 (
                        {registrations.filter(r => r.examId === adminExamFilter).length}人 )
                      </h4>
                      <p className="text-slate-400 text-xs italic">座次状态显示为灰红“待排定”时，代表学生无法看到准考证座室。</p>
                    </div>

                    {registrations.filter(r => r.examId === adminExamFilter).length === 0 ? (
                      <div className="text-center p-8 text-slate-400 text-xs">
                        当前暂无模拟学生在此场报考，请切回【学生端】选中模拟人并在报考大厅点击“立即报名”。
                      </div>
                    ) : (
                      <div className="overflow-x-auto border border-slate-150 rounded-xl">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead className="bg-slate-50 border-b border-slate-150 font-bold text-slate-600">
                            <tr>
                              <th className="p-3">考生身份证号</th>
                              <th className="p-3">考生姓名</th>
                              <th className="p-3">年级班级</th>
                              <th className="p-3">联系方式</th>
                              <th className="p-3">所配证件照</th>
                              <th className="p-3">分配课室 & 座位</th>
                              <th className="p-3 text-right">调配操作</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {registrations
                              .filter(rg => rg.examId === adminExamFilter)
                              .map(reg => {
                                const stud = students.find(s => s.id === reg.studentId);
                                if (!stud) return null;

                                return (
                                  <tr key={reg.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="p-3 font-mono text-slate-500 font-bold">
                                      {reg.studentId}
                                    </td>
                                    <td className="p-3 font-semibold text-slate-800 font-display">
                                      {stud.name}
                                    </td>
                                    <td className="p-3">
                                      {stud.grade} · {stud.class}
                                    </td>
                                    <td className="p-3 font-mono">
                                      {stud.phone || '未留手机'}
                                    </td>
                                    <td className="p-3">
                                      {stud.avatar ? (
                                        <div className="w-8 h-8 rounded bg-slate-100 overflow-hidden border border-slate-200">
                                          <img src={stud.avatar} className="w-full h-full object-cover" alt="Avatar Thumbnail" />
                                        </div>
                                      ) : (
                                        <span className="text-[10px] text-red-500 bg-red-50 px-1.5 py-0.5 rounded font-bold">无头像</span>
                                      )}
                                    </td>
                                    <td className="p-3">
                                      {reg.roomName && reg.seatNumber ? (
                                        <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-1 rounded inline-block">
                                          🏠 {reg.roomName} / 【{reg.seatNumber}】
                                        </span>
                                      ) : (
                                        <span className="text-slate-400 italic bg-amber-50 text-amber-600 border border-amber-100 px-1.5 py-0.5 rounded text-[10px]">
                                          ⏳ 考位和考舍待编排
                                        </span>
                                      )}
                                    </td>
                                    <td className="p-3 text-right">
                                      <button
                                        onClick={() => {
                                          const nextRoom = rooms[0]?.name || '默认一考场';
                                          const randomSeatNum = Math.floor(Math.random() * 20) + 1;
                                          const randomSeatStr = `A${String(randomSeatNum).padStart(2, '0')}`;
                                          
                                          const nextRegs = registrations.map(item => {
                                            if (item.id === reg.id) {
                                              return {
                                                ...item,
                                                roomName: nextRoom,
                                                seatNumber: randomSeatStr
                                              };
                                            }
                                            return item;
                                          });
                                          setRegistrations(nextRegs);
                                          triggerSave(exams, students, rooms, nextRegs, activeStudentId);
                                          alert(`手动微调成功！已强制插位分配为 ${nextRoom} - 座位 ${randomSeatStr}`);
                                        }}
                                        className="text-[11px] text-indigo-600 hover:bg-indigo-50 px-2 py-1 border border-indigo-100 rounded-lg font-bold"
                                      >
                                        手动随机排座
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })}
                          </tbody>
                        </table>
                      </div>
                    )}

                  </div>

                </div>
              )}

              {/* Board D: Grades Editor and Publication */}
              {adminTab === 'grades' && (
                <div className="space-y-6">
                  
                  {/* Selector Header info */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <h3 className="text-base font-bold text-slate-800">阅卷成绩自主判定发布台</h3>
                      <p className="text-slate-500 text-xs mt-0.5">发布并存储每个科目的具体得分。我们将即时更新学生端的及格与证书授权状态。</p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap w-full md:w-auto text-xs font-semibold">
                      <select
                        className="bg-slate-50 border border-slate-200 p-2 rounded-xl text-slate-800 font-bold focus:outline-none transition-all cursor-pointer w-full md:w-64"
                        value={adminExamFilter}
                        onChange={(e) => setAdminExamFilter(e.target.value)}
                      >
                        {exams.map(ex => (
                          <option key={ex.id} value={ex.id}>{ex.name}</option>
                        ))}
                      </select>

                      <div className="flex gap-2 w-full sm:w-auto">
                        <button
                          onClick={() => handleQuickPresetScores(adminExamFilter, 'all-pass')}
                          className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-3 rounded-xl hover:shadow tracking-widest leading-relaxed whitespace-nowrap"
                        >
                          一键全员及格
                        </button>
                        <button
                          onClick={() => handleQuickPresetScores(adminExamFilter, 'all-fail')}
                          className="w-full sm:w-auto bg-slate-800 hover:bg-slate-900 text-white py-2 px-3 rounded-xl hover:shadow tracking-widest leading-relaxed whitespace-nowrap"
                        >
                          一键模拟不及格员
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Grades Entry Sheet */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm space-y-4">
                    
                    <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                      <span className="text-sm font-bold text-slate-800">
                        学生总得分登记明细成绩：
                      </span>
                      <span className="text-slate-400 text-xs">
                        (在学生完成相应报志愿及考位自动分配后，可双击或直接修改各课分数值)
                      </span>
                    </div>

                    {registrations.filter(r => r.examId === adminExamFilter).length === 0 ? (
                      <div className="text-center p-8 text-slate-400 text-xs">
                        该场测评考试暂无报名的考生，请先切换到学生端账户进行模拟报考。
                      </div>
                    ) : (
                      <div className="overflow-x-auto border border-slate-150 rounded-xl">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead className="bg-slate-50 border-b border-slate-150 font-bold text-slate-600">
                            <tr>
                              <th className="p-3">考生姓名</th>
                              <th className="p-3">班级 grade</th>
                              <th className="p-3">排定座位</th>
                              {exams.find(e => e.id === adminExamFilter)?.subjects.map(sub => (
                                <th key={sub.name} className="p-3">
                                  {sub.name} (满分：{sub.fullScore}分 | 及格：{sub.passScore})
                                </th>
                              ))}
                              <th className="p-3 text-right">鉴定状态</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {registrations
                              .filter(r => r.examId === adminExamFilter)
                              .map(reg => {
                                const student = students.find(s => s.id === reg.studentId);
                                const currentExam = exams.find(e => e.id === adminExamFilter);
                                if (!student || !currentExam) return null;

                                const currentResult = getExamResultStatus(reg, currentExam);

                                return (
                                  <tr key={reg.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="p-3 font-semibold text-slate-800">
                                      {student.name}
                                    </td>
                                    <td className="p-3 text-slate-500">
                                      {student.grade} · {student.class}
                                    </td>
                                    <td className="p-3">
                                      <span className="text-slate-600">
                                        {reg.roomName ? `${reg.seatNumber}` : '暂无座位'}
                                      </span>
                                    </td>
                                    {currentExam.subjects.map(subject => {
                                      const currentScoreValue = reg.scores[subject.name] ?? '';
                                      
                                      return (
                                        <td key={subject.name} className="p-3 font-mono">
                                          <div className="flex items-center gap-1.5 w-24">
                                            <input
                                              type="number"
                                              className="w-16 border border-slate-200 rounded p-1 bg-slate-50 focus:bg-white text-center font-bold"
                                              value={currentScoreValue}
                                              onChange={(e) => handleSaveStudentScore(reg.id, subject.name, Number(e.target.value))}
                                              min="0"
                                              max={subject.fullScore}
                                            />
                                            <span className="text-slate-400">分</span>
                                          </div>
                                        </td>
                                      );
                                    })}
                                    <td className="p-3 text-right">
                                      {reg.isGraded ? (
                                        <span className={`inline-flex items-center gap-0.5 font-bold px-2 py-0.5 rounded text-[10px] ${
                                          currentResult.isPassed 
                                            ? 'bg-emerald-50 text-emerald-600' 
                                            : 'bg-rose-50 text-rose-500'
                                        }`}>
                                          {currentResult.isPassed ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                                          {currentResult.text}
                                        </span>
                                      ) : (
                                        <span className="bg-slate-100 text-slate-400 text-[10px] px-2 py-0.5 rounded">未评分录入</span>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })}
                          </tbody>
                        </table>
                      </div>
                    )}

                  </div>

                </div>
              )}

            </div>

          </div>
        )}

      </main>

      {/* Footer Details */}
      <footer className="no-print mt-auto bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 QuizMaster Pro 考试综合鉴定及座次编排管理系统</p>
          <p className="mt-1 font-mono">旨在提供线下严谨考试报名、自动考场防重、合格证书打印的优秀闭环体验</p>
        </div>
      </footer>

      {/* MODALS SECTION: Printable Ticket Preview */}
      {showTicketModal && selectedTicketReg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            
            {/* Header */}
            <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center no-print">
              <span className="font-bold text-slate-800 text-sm flex items-center gap-1">
                <Printer className="h-4 w-4 text-indigo-500" />
                准考证详情 (可按Ctrl+P或使用打印快捷键)
              </span>
              <button
                onClick={() => setShowTicketModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-200 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Main scrollable body (Printable layout is wrapper "print-area") */}
            <div className="p-6 overflow-y-auto print-area bg-gradient-to-br from-indigo-50/10 via-white to-slate-50/10">
              
              {/* Outer border container */}
              <div className="border-[3px] border-double border-slate-800/80 p-5 space-y-5 rounded-lg bg-white relative shadow-sm">
                
                {/* Header design */}
                <div className="text-center border-b border-dashed border-slate-300 pb-4">
                  <h2 className="text-slate-800 font-extrabold text-lg tracking-wider font-display shrink-0">
                    学业与专业技能线上考评系统
                  </h2>
                  <h1 className="text-slate-900 font-black text-xl tracking-widest mt-1">
                    准 考 证 (ADMISSION TICKET)
                  </h1>
                </div>

                {/* Candidate detail grids */}
                <div className="flex gap-6 items-start">
                  
                  {/* Photo details */}
                  <div className="w-28 h-36 border border-slate-300 rounded shrink-0 bg-slate-50 overflow-hidden relative flex items-center justify-center self-start">
                    {students.find(s => s.id === selectedTicketReg.studentId)?.avatar ? (
                      <img
                        src={students.find(s => s.id === selectedTicketReg.studentId)?.avatar}
                        alt="Candidate photograph"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-slate-300 font-mono text-[10px] text-center p-2">
                        [ 缺免冠证件照 ]
                      </div>
                    )}
                  </div>

                  {/* Text details table */}
                  <div className="flex-grow space-y-2 text-xs md:text-sm text-slate-700">
                    <p className="flex justify-between border-b border-slate-100 pb-1">
                      <span className="text-slate-400 shrink-0">准考编号:</span>
                      <strong className="font-mono text-slate-800 tracking-wider">
                        {selectedTicketReg.studentId}
                      </strong>
                    </p>
                    <p className="flex justify-between border-b border-slate-100 pb-1">
                      <span className="text-slate-400 shrink-0">学生姓名:</span>
                      <strong className="text-slate-800">
                        {students.find(s => s.id === selectedTicketReg.studentId)?.name || '--'}
                      </strong>
                    </p>
                    <p className="flex justify-between border-b border-slate-100 pb-1">
                      <span className="text-slate-400 shrink-0">性别/年级:</span>
                      <strong className="text-slate-800">
                        {students.find(s => s.id === selectedTicketReg.studentId)?.gender === 'male' ? '男' : '女'} |{' '}
                        {students.find(s => s.id === selectedTicketReg.studentId)?.grade || '--'}
                      </strong>
                    </p>
                    <p className="flex justify-between border-b border-slate-100 pb-1">
                      <span className="text-slate-400 shrink-0">所属班级:</span>
                      <strong className="text-slate-800">
                        {students.find(s => s.id === selectedTicketReg.studentId)?.class || '--'}
                      </strong>
                    </p>
                    <p className="flex justify-between border-b-2 border-indigo-100 pb-1 font-sans">
                      <span className="text-indigo-600 font-bold shrink-0">考场分配:</span>
                      <strong className="text-indigo-800 font-black">
                        {selectedTicketReg.roomName || '等待排监教务统一分配考区'}
                      </strong>
                    </p>
                    <p className="flex justify-between border-b-2 border-indigo-100 pb-1 font-sans">
                      <span className="text-indigo-600 font-bold shrink-0">排定座号:</span>
                      <strong className="text-indigo-800 font-black">
                        {selectedTicketReg.seatNumber || '等待一键编座'}
                      </strong>
                    </p>
                  </div>

                </div>

                {/* Exam timetables */}
                <div className="space-y-2 pt-2 border-t border-dashed border-slate-200">
                  <span className="text-xs font-bold text-slate-800 block">各科目考试时间与机位安排：</span>
                  
                  <div className="space-y-1.5 text-xs text-slate-600">
                    {exams.find(e => e.id === selectedTicketReg.examId)?.subjects.map((sub, i) => (
                      <div key={i} className="flex justify-between bg-slate-50 p-2 border border-slate-100 rounded">
                        <strong className="text-slate-800">{sub.name}</strong>
                        <span className="font-mono text-[11px] text-slate-500">
                          {sub.date} ({sub.startTime} - {sub.endTime})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Warning terms */}
                <div className="bg-amber-50 p-3 rounded text-[10px] text-slate-500 border border-amber-100 leading-relaxed font-sans">
                  <strong>* 考生入场注意事项：</strong>
                  <p className="mt-0.5">
                    {exams.find(e => e.id === selectedTicketReg.examId)?.notice || 
                      '1. 必须持本准考证与本人身份证等有效法兰凭证进入考区；2. 考试开始15分钟后严禁入座入场考试。'}
                  </p>
                </div>

              </div>

            </div>

            {/* Bottom Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3 no-print">
              <button
                onClick={() => setShowTicketModal(false)}
                className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-500"
              >
                关闭预览
              </button>
              <button
                onClick={() => window.print()}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm"
              >
                <Printer className="h-4 w-4" />
                启动系统打印机
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODALS SECTION: High-Energy custom Official Certificate Modal Printing */}
      {showCertModal && selectedCertReg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Header no print */}
            <div className="p-4 bg-slate-100 border-b border-slate-200 flex justify-between items-center no-print">
              <span className="font-bold text-slate-800 text-xs sm:text-sm flex items-center gap-1">
                <Award className="h-4 w-4 text-emerald-600 animate-bounce" />
                考试结业合格证书预览 (官方签发式)
              </span>
              <button
                onClick={() => setShowCertModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-200 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Main content certificates preview */}
            <div className="p-6 sm:p-8 overflow-y-auto print-area bg-gradient-to-br from-yellow-50/20 via-white to-orange-50/10 flex justify-center items-center">
              
              {/* Massive Classic Certificate style container */}
              <div 
                className="w-full aspect-[1.414/1] border-[10px] border-double border-indigo-900/90 p-6 md:p-8 rounded-lg bg-white relative flex flex-col justify-between overflow-hidden shadow-inner font-serif"
                style={{ backgroundImage: 'radial-gradient(circle at center, #ffffff 0%, #fefcf7 100%)' }}
              >
                
                {/* 4 Corners antique classic pattern alignments */}
                <div className="absolute top-4 left-4 w-10 h-10 border-t-[3px] border-l-[3px] border-slate-500/80"></div>
                <div className="absolute top-4 right-4 w-10 h-10 border-t-[3px] border-r-[3px] border-slate-500/80"></div>
                <div className="absolute bottom-4 left-4 w-10 h-10 border-b-[3px] border-l-[3px] border-slate-500/80"></div>
                <div className="absolute bottom-4 right-4 w-10 h-10 border-b-[3px] border-r-[3px] border-slate-500/80"></div>

                {/* Certificate main title headers */}
                <div className="text-center space-y-1 mt-2">
                  <h1 className="text-slate-800 font-extrabold text-2xl tracking-widest leading-none drop-shadow-sm font-sans uppercase">
                    {exams.find(e => e.id === selectedCertReg.examId)?.certificateConfig.title || '鉴定合格证书'}
                  </h1>
                  <span className="text-xs text-slate-400 font-sans tracking-widest font-bold">CERTIFICATE OF EXCELLENT COMPLETION</span>
                  <div className="w-1/3 h-0.5 bg-gradient-to-r from-transparent via-slate-400 to-transparent mx-auto mt-2"></div>
                </div>

                {/* Substantive main congrats text sections */}
                <div className="space-y-4 my-6 text-sm text-slate-700 leading-relaxed max-w-xl mx-auto font-sans">
                  <p className="text-base font-bold text-slate-800 border-b border-slate-200. pb-1">
                    考生姓名：<strong className="text-lg text-indigo-900">{students.find(s => s.id === selectedCertReg.studentId)?.name || '未录入'}</strong>
                    <span className="text-xs text-slate-400 font-mono pr-2 font-light"> (ID: {selectedCertReg.studentId})</span>
                  </p>
                  
                  <p className="indent-8 text-slate-700 text-xs sm:text-sm tracking-all leading-loose">
                    {exams.find(e => e.id === selectedCertReg.examId)?.certificateConfig.customText || 
                      '在本季度统测评级中由于在各学科及线下实践中均表现卓越，达到满意的及格合格标准，评测结果杰出，特此认定授权。'}
                  </p>

                  <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-[11px] h-fit leading-none mb-3">
                    <span className="text-slate-500">考核项目： {exams.find(e => e.id === selectedCertReg.examId)?.name}</span>
                    <span className="font-mono text-indigo-700 font-bold">
                      综合合格分数达标点 (
                      {Object.entries(selectedCertReg.scores).map(([k, v]) => `${k}:${v}分`).join(' | ')}
                      )
                    </span>
                  </div>
                </div>

                {/* Stamp layout footer */}
                <div className="flex justify-between items-end mt-auto pt-4 text-xs">
                  
                  {/* Left elements: Certificate index */}
                  <div className="space-y-0.5 text-slate-400 text-[11px] font-mono">
                    <p>证书认证编码: <span className="text-slate-800 font-bold">QZ-{selectedCertReg.id.toUpperCase()}</span></p>
                    <p>日期：{new Date().toISOString().substring(0, 10)}</p>
                  </div>

                  {/* Right elements with red official simulated seal */}
                  <div className="text-right space-y-1 relative pr-4 font-sans shrink-0">
                    <p className="text-slate-400 text-[10px] uppercase">ISSUING AUTHORITY</p>
                    <p className="text-slate-800 font-black text-xs">
                      {exams.find(e => e.id === selectedCertReg.examId)?.certificateConfig.orgName || '考评鉴定委协会'}
                    </p>
                    <p className="text-slate-400 text-[10px]">全国教育组联合签章</p>

                    {/* Official red ink stamp */}
                    {exams.find(e => e.id === selectedCertReg.examId)?.certificateConfig.hasStamp && (
                      <div className="absolute -top-12 right-6 w-24 h-24 border-4 border-rose-500 bg-transparent rounded-full flex items-center justify-center stamp-rotate opacity-70 pointer-events-none self-center z-10">
                        <div className="border border-dashed border-rose-500 rounded-full w-[84px] h-[84px] flex flex-col items-center justify-center p-1 leading-none text-rose-500 select-none">
                          <span className="text-[9px] font-black tracking-tighter text-center">
                            {exams.find(e => e.id === selectedCertReg.examId)?.certificateConfig.stampName || '考评鉴定委评委会'}
                          </span>
                          <span className="text-[12px] font-black mt-1">★</span>
                          <span className="text-[8px] tracking-widest font-black mt-1">证书章印</span>
                        </div>
                      </div>
                    )}
                  </div>

                </div>

              </div>

            </div>

            {/* Print trigger footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3 no-print">
              <button
                onClick={() => setShowCertModal(false)}
                className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-500"
              >
                关闭预览
              </button>
              <button
                onClick={() => window.print()}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm"
              >
                <Printer className="h-4 w-4" />
                打印证书 / 保存为 PDF
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
