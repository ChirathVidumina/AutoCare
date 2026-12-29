// 64 characters without look-alikes (0/O/o, 1/I/l), so each random byte maps evenly.
const CHARACTERS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#$%&*!?";
const LENGTH = 12;

/** Random one-time password with upper and lower case letters, a digit and a symbol. */
export function generateTemporaryPassword(): string {
  for (;;) {
    const bytes = crypto.getRandomValues(new Uint8Array(LENGTH));
    const password = Array.from(bytes, (byte) => CHARACTERS[byte % CHARACTERS.length]).join("");
    if ([/[A-Z]/, /[a-z]/, /\d/, /[^A-Za-z\d]/].every((rule) => rule.test(password)))
      return password;
  }
}
