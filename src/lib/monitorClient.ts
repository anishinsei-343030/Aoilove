import { mapOwnerError, type OwnerFetchResult } from '@/lib/moderation'
import { getOwnerSupabase } from '@/lib/supabase'
import type {
  MonitorAction,
  MonitorCommand,
  MonitorInterval,
  MonitorLocation,
  MonitorNickname,
} from '@/lib/monitorApi'

export type MonitorVerifyResult = 'valid' | 'invalid' | 'needs-sql' | 'unavailable'
export type MonitorWriteResult = 'ok' | 'wrong-pass' | 'needs-sql' | 'unavailable'

export async function verifyMonitorPassphrase(pass: string): Promise<MonitorVerifyResult> {
  try {
    const supabase = await getOwnerSupabase()
    const { data, error } = await supabase.rpc('verify_monitor_passphrase', {
      p_pass: pass.trim(),
    })
    if (error) {
      const reason = mapOwnerError(error.code, error.message)
      return reason === 'wrong-pass' ? 'invalid' : reason
    }
    if (data === true) return 'valid'
    if (data === false) return 'invalid'
    return 'unavailable'
  } catch {
    return 'unavailable'
  }
}

export async function fetchMonitorLocationsOwner(
  pass: string,
  deviceLabel?: string,
  limit = 50
): Promise<OwnerFetchResult<MonitorLocation>> {
  try {
    const supabase = await getOwnerSupabase()
    const { data, error } = await supabase.rpc('get_monitor_locations_owner', {
      p_pass: pass.trim(),
      p_device_label: deviceLabel || null,
      p_limit: limit,
    })
    if (error) {
      return { status: mapOwnerError(error.code, error.message) }
    }
    return { status: 'ok', items: Array.isArray(data) ? (data as MonitorLocation[]) : [] }
  } catch {
    return { status: 'unavailable' }
  }
}

export async function fetchMonitorCommandsOwner(
  pass: string
): Promise<OwnerFetchResult<MonitorCommand>> {
  try {
    const supabase = await getOwnerSupabase()
    const { data, error } = await supabase.rpc('get_monitor_commands_owner', {
      p_pass: pass.trim(),
    })
    if (error) return { status: mapOwnerError(error.code, error.message) }
    return { status: 'ok', items: Array.isArray(data) ? (data as MonitorCommand[]) : [] }
  } catch {
    return { status: 'unavailable' }
  }
}

export async function fetchMonitorNicknamesOwner(
  pass: string
): Promise<OwnerFetchResult<MonitorNickname>> {
  try {
    const supabase = await getOwnerSupabase()
    const { data, error } = await supabase.rpc('get_monitor_nicknames_owner', {
      p_pass: pass.trim(),
    })
    if (error) return { status: mapOwnerError(error.code, error.message) }
    return { status: 'ok', items: Array.isArray(data) ? (data as MonitorNickname[]) : [] }
  } catch {
    return { status: 'unavailable' }
  }
}

export async function sendMonitorCommand(
  pass: string,
  deviceLabel: string,
  action: MonitorAction,
  intervalMinutes: MonitorInterval
): Promise<MonitorWriteResult> {
  try {
    const supabase = await getOwnerSupabase()
    const { error } = await supabase.rpc('set_monitor_command', {
      p_pass: pass.trim(),
      p_device_label: deviceLabel,
      p_action: action,
      p_interval_minutes: intervalMinutes,
    })
    if (error) return mapOwnerError(error.code, error.message)
    return 'ok'
  } catch {
    return 'unavailable'
  }
}

export async function deleteMonitorLocationOwner(
  pass: string,
  id: number
): Promise<MonitorWriteResult> {
  try {
    const supabase = await getOwnerSupabase()
    const { error } = await supabase.rpc('delete_monitor_location_owner', {
      p_pass: pass.trim(),
      p_id: id,
    })
    if (error) return mapOwnerError(error.code, error.message)
    return 'ok'
  } catch {
    return 'unavailable'
  }
}

export async function clearMonitorLocationsOwner(
  pass: string,
  deviceLabel?: string
): Promise<MonitorWriteResult> {
  try {
    const supabase = await getOwnerSupabase()
    const { error } = await supabase.rpc('clear_monitor_locations_owner', {
      p_pass: pass.trim(),
      p_device_label: deviceLabel || null,
    })
    if (error) return mapOwnerError(error.code, error.message)
    return 'ok'
  } catch {
    return 'unavailable'
  }
}

export async function setMonitorNicknameOwner(
  pass: string,
  deviceLabel: string,
  nickname: string
): Promise<MonitorWriteResult> {
  try {
    const supabase = await getOwnerSupabase()
    const { error } = await supabase.rpc('set_monitor_nickname_owner', {
      p_pass: pass.trim(),
      p_device_label: deviceLabel,
      p_nickname: nickname.trim().slice(0, 40),
    })
    if (error) return mapOwnerError(error.code, error.message)
    return 'ok'
  } catch {
    return 'unavailable'
  }
}
