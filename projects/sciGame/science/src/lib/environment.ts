// Plain HTTP is only intended for the optional local classroom server.
// A school Wi-Fi without internet access can still reach the teacher's computer.
export const classroom = location.protocol === 'http:' && !window.isSecureContext
