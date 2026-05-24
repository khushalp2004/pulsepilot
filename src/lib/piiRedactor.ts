/**
 * PII Redaction & Sanitization Engine
 * Client/Server-side utility to scrub sensitive customer details
 * (Credit Cards, Email Addresses, Authorization tokens) from telemetry data.
 */

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

// Visa, Mastercard, Amex, Discover common card patterns
const CREDIT_CARD_REGEX = /\b(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|6(?:011|5[0-9][0-9])[0-9]{12}|3[47][0-9]{13}|3(?:0[0-5]|[68][0-9])[0-9]{11}|(?:2131|1800|35\d{3})\d{11})\b/g;

// Authorization headers (Bearer tokens, Basic tokens, secret API keys)
const AUTH_TOKEN_REGEX = /(?:Bearer\s+[A-Za-z0-9\-._~\+/]+=*)|(?:Basic\s+[A-Za-z0-9\-._~\+/]+=*)|(?:pp_key_[A-Za-z0-9_]+)/gi;

/**
 * Recursively scans any object or string and redacts matching PII patterns.
 */
export function redactPII(input: any): any {
  if (input === null || input === undefined) {
    return input;
  }

  if (typeof input === "string") {
    let sanitized = input;
    
    // Redact emails
    sanitized = sanitized.replace(EMAIL_REGEX, "[REDACTED EMAIL]");
    
    // Redact credit cards
    sanitized = sanitized.replace(CREDIT_CARD_REGEX, "[REDACTED CREDIT_CARD]");
    
    // Redact authorization tokens
    sanitized = sanitized.replace(AUTH_TOKEN_REGEX, "[REDACTED AUTH_TOKEN]");
    
    return sanitized;
  }

  if (Array.isArray(input)) {
    return input.map((item) => redactPII(item));
  }

  if (typeof input === "object") {
    const scrubbed: any = {};
    for (const key of Object.keys(input)) {
      const lowerKey = key.toLowerCase();
      
      // If the key itself implies a secret/credential, redact it directly
      if (
        lowerKey.includes("password") ||
        lowerKey.includes("secret") ||
        lowerKey.includes("token") ||
        lowerKey.includes("cardnumber") ||
        lowerKey.includes("cvv") ||
        lowerKey.includes("apikey") ||
        lowerKey.includes("api_key")
      ) {
        if (typeof input[key] === "string" && input[key].startsWith("pp_key_")) {
          // Keep API Key format prefix readable for system matches but redact actual key body
          scrubbed[key] = input[key].substring(0, 10) + "...[REDACTED]";
        } else {
          scrubbed[key] = "[REDACTED CREDENTIAL]";
        }
      } else {
        scrubbed[key] = redactPII(input[key]);
      }
    }
    return scrubbed;
  }

  return input;
}
