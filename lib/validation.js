export function validatePassword(password) {
  if (typeof password !== "string" || password.length < 8 || password.length > 128) {
    return "Password must be 8–128 characters";
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password needs at least one letter and one number";
  }
  return null;
}

export function validateRegistration({ name, email, password, phone, image } = {}) {
  const errors = {};
  const text = (value) => (typeof value === "string" ? value.trim() : "");

  if (text(name).length < 2 || text(name).length > 60) errors.name = "Name must be 2–60 characters";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text(email))) errors.email = "Enter a valid email";

  const passwordError = validatePassword(password);
  if (passwordError) errors.password = passwordError;

  if (!/^\+?\d{10,15}$/.test(text(phone))) errors.phone = "Enter 10–15 digits";
  if (image && !/^https?:\/\/\S+$/.test(text(image))) errors.image = "Enter a valid image URL";

  return errors;
}