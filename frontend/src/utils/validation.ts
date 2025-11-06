// 邮箱验证
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// URL验证
export function validateUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

// 手机号验证
export function validatePhone(phone: string): boolean {
  const phoneRegex = /^1[3-9]\d{9}$/;
  return phoneRegex.test(phone);
}

// 身份证号验证
export function validateIdCard(idCard: string): boolean {
  const idCardRegex =
    /^[1-9]\d{5}(18|19|20)\d{2}((0[1-9])|(1[0-2]))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$/;
  return idCardRegex.test(idCard);
}

// 必填字段验证
export function validateRequired(value: any): boolean {
  if (typeof value === "string") {
    return value.trim().length > 0;
  }
  return value !== null && value !== undefined && value !== "";
}

// 最小长度验证
export function validateMinLength(value: string, minLength: number): boolean {
  return value.length >= minLength;
}

// 最大长度验证
export function validateMaxLength(value: string, maxLength: number): boolean {
  return value.length <= maxLength;
}

// 数字范围验证
export function validateNumberRange(
  value: number,
  min: number,
  max: number
): boolean {
  return value >= min && value <= max;
}

// 正则表达式验证
export function validatePattern(value: string, pattern: RegExp): boolean {
  return pattern.test(value);
}

// 表单验证器
export function createValidator(rules: Record<string, any[]>) {
  return (data: Record<string, any>) => {
    const errors: Record<string, string> = {};

    for (const [field, fieldRules] of Object.entries(rules)) {
      const value = data[field];

      for (const rule of fieldRules) {
        if (typeof rule === "function") {
          const result = rule(value);
          if (result !== true) {
            errors[field] = result;
            break;
          }
        } else if (typeof rule === "object") {
          const { validator, message } = rule;
          if (!validator(value)) {
            errors[field] = message;
            break;
          }
        }
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  };
}
