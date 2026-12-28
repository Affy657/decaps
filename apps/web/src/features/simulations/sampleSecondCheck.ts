import type { ProposedKey, SecondCheck } from '@/shared/api/client'

const SECRET = 'TEST'.repeat(8)

export const NO_SECOND_CHECK: SecondCheck = { isSetUp: false, isOpen: false, recoveryCodesLeft: 0 }

export const SECOND_CHECK_ASKED: SecondCheck = {
  isSetUp: true,
  isOpen: false,
  recoveryCodesLeft: 10,
}

export const SECOND_CHECK_PASSED: SecondCheck = { ...SECOND_CHECK_ASKED, isOpen: true }

export const FEW_RECOVERY_CODES: SecondCheck = { ...SECOND_CHECK_PASSED, recoveryCodesLeft: 1 }

export const NEW_KEY: ProposedKey = {
  secret: SECRET,
  address: `otpauth://totp/Decaps:Simulation?secret=${SECRET}&issuer=Decaps&algorithm=SHA256&digits=6&period=30`,
}

export const NEW_RECOVERY_CODES = {
  codes: [
    '23456',
    '34567',
    '45678',
    '56789',
    '6789A',
    '789AB',
    '89ABC',
    '9ABCD',
    'ABCDE',
    'BCDEF',
  ].map((start) => `${start}-WXYZ2`),
}
