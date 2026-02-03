
export type Language = 'en' | 'th';

export const translations = {
  en: {
    nav: {
      catalog: 'Knowledge Base',
      admin: 'System Control',
      login: 'Secure Login',
      logout: 'Sign Out',
      knowledgeHub: 'Digital Knowledge Hub'
    },
    hero: {
      title: 'Digital Learning',
      accent: 'Knowledge Hub',
      placeholder: 'Search documentation, videos, or specific tags...',
      resultsTitle: 'Search Results'
    },
    home: {
      title: 'Learning Categories',
      sub: 'Please select a department or track to begin',
      items: 'Resources'
    },
    detail: {
      back: 'Return to Library',
      materials: 'Available Resources',
      launch: 'Access Content',
      orientation: 'Audio Overview',
      noTags: 'General'
    },
    login: {
      title: 'Authorized Access',
      sub: 'Multi-character verification required',
      placeholder: 'Enter Security Password',
      button: 'Authenticate',
      abort: 'Cancel'
    },
    dashboard: {
      title: 'Management Console',
      sub: 'Configuration and Content Administration',
      stats: {
        totalItems: 'Active Assets',
        activeUsers: 'Live Sessions',
        completion: 'Efficiency'
      },
      access: 'Authorization',
      builder: 'Structure Configuration',
      catName: 'Category Name',
      iconSet: 'Visual Identifier',
      description: 'Brief Description',
      suggest: 'AI ASSISTANT',
      deploy: 'Publish Category',
      manager: 'Resource Inventory',
      save: 'Upload Content',
      audit: 'System Logs',
      owner: 'Master Security Control',
      itemTags: 'Key Tags',
      uploadFile: 'Attach Digital Asset',
      orUrl: 'or Reference URL',
      fileName: 'File Entity',
      security: 'Infrastructure Security',
      changeAdminCode: 'Set New Admin Password',
      changeOwnerCode: 'Set New Owner Password',
      updateCode: 'Update Security Credentials',
      minChar: 'Minimum 6 characters required'
    },
    toasts: {
      welcome: 'Authentication Successful',
      logout: 'Session Ended Successfully',
      catCreated: 'Category Successfully Published',
      itemAdded: 'Content Asset Synchronized',
      invalid: 'Invalid Password. Access Denied.',
      codeUpdated: 'Security Credentials Updated',
      tooShort: 'Password must be at least 6 characters'
    }
  },
  th: {
    nav: {
      catalog: 'ฐานความรู้',
      admin: 'แผงควบคุมระบบ',
      login: 'เข้าสู่ระบบ',
      logout: 'ออกจากระบบ',
      knowledgeHub: 'ศูนย์รวมความรู้ดิจิทัล'
    },
    hero: {
      title: 'ระบบการเรียนรู้',
      accent: 'Knowledge Hub',
      placeholder: 'ค้นหาคู่มือ, วิดีโอ หรือแท็กที่เกี่ยวข้อง...',
      resultsTitle: 'ผลลัพธ์การค้นหา'
    },
    home: {
      title: 'หมวดหมู่การเรียนรู้',
      sub: 'เลือกแผนกหรือหลักสูตรเพื่อเริ่มต้นศึกษา',
      items: 'ทรัพยากร'
    },
    detail: {
      back: 'กลับสู่หน้าหลัก',
      materials: 'เนื้อหาหลักสูตร',
      launch: 'เปิดเนื้อหา',
      orientation: 'เสียงบรรยายสรุป',
      noTags: 'ทั่วไป'
    },
    login: {
      title: 'การเข้าถึงที่ได้รับอนุญาต',
      sub: 'กรุณากรอกรหัสผ่านเพื่อเข้าสู่ระบบ',
      placeholder: 'ระบุรหัสผ่านความปลอดภัย',
      button: 'ยืนยันตัวตน',
      abort: 'ยกเลิก'
    },
    dashboard: {
      title: 'การจัดการระบบ',
      sub: 'กำหนดค่าหมวดหมู่และจัดการคลังเนื้อหา',
      stats: {
        totalItems: 'จำนวนไฟล์ที่ใช้งาน',
        activeUsers: 'ผู้ใช้งานขณะนี้',
        completion: 'ประสิทธิภาพการใช้งาน'
      },
      access: 'ระดับสิทธิ์',
      builder: 'กำหนดโครงสร้างหมวดหมู่',
      catName: 'ชื่อหมวดหมู่',
      iconSet: 'ไอคอนระบุประเภท',
      description: 'คำอธิบายโดยสังเขป',
      suggest: 'ผู้ช่วย AI',
      deploy: 'บันทึกหมวดหมู่',
      manager: 'คลังทรัพยากร',
      save: 'อัปโหลดเนื้อหา',
      audit: 'บันทึกการทำงาน',
      owner: 'การควบคุมความปลอดภัยสูงสุด',
      itemTags: 'แท็กสำคัญ',
      uploadFile: 'แนบไฟล์ดิจิทัล (Video/PDF)',
      orUrl: 'หรือ ระบุลิงก์อ้างอิง',
      fileName: 'ชื่อไฟล์',
      security: 'โครงสร้างพื้นฐานความปลอดภัย',
      changeAdminCode: 'ตั้งรหัสผ่านแอดมินใหม่',
      changeOwnerCode: 'ตั้งรหัสผ่านเจ้าของใหม่',
      updateCode: 'อัปเดตรหัสผ่านความปลอดภัย',
      minChar: 'ต้องมีความยาวอย่างน้อย 6 ตัวอักษร'
    },
    toasts: {
      welcome: 'ยืนยันตัวตนสำเร็จ',
      logout: 'ออกจากระบบเรียบร้อย',
      catCreated: 'สร้างหมวดหมู่ใหม่สำเร็จ',
      itemAdded: 'อัปโหลดเนื้อหาสำเร็จ',
      invalid: 'รหัสผ่านไม่ถูกต้อง การเข้าถึงถูกปฏิเสธ',
      codeUpdated: 'อัปเดตรหัสผ่านเรียบร้อยแล้ว',
      tooShort: 'รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร'
    }
  }
};
