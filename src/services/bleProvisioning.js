// Web Bluetooth provisioning for AeroEye drones.
// Protocol matches pair.html: 4-byte big-endian length + UTF-8 JSON frame,
// written in chunks to the writable characteristic of the AeroEye service.

const SERVICE_UUID = 'a07498ca-ad5b-474e-940d-16f1fbe7e8cd'
const DEVICE_NAME_PREFIX = 'AeroEye'
const CHUNK_SIZE = 180
const CONFIRM_TIMEOUT_MS = 60000
const MAX_ATTEMPTS = 3
const RETRY_DELAY_MS = 800
const CONNECT_TIMEOUT_MS = 15000
const GATT_OP_TIMEOUT_MS = 10000
const NOTIFY_TIMEOUT_MS = 5000
const RESET_FRAME = new Uint8Array(4) // length 0 = clear the device buffer
const LAST_DEVICE_KEY = 'aeroeye.lastDeviceId'

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function withTimeout(promise, ms, message) {
  let timer
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(message || 'Timed out')), ms)
  })
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer))
}

export function isBluetoothSupported() {
  return typeof navigator !== 'undefined' && !!navigator.bluetooth
}

export async function requestAeroEyeDevice() {
  if (!isBluetoothSupported()) {
    throw new Error(
      'Web Bluetooth is not supported in this browser. Use Chrome/Edge over HTTPS.',
    )
  }
  try {
    return await navigator.bluetooth.requestDevice({
      filters: [{ namePrefix: DEVICE_NAME_PREFIX }],
      optionalServices: [SERVICE_UUID],
    })
  } catch (err) {
    if (err.name === 'NotFoundError') {
      throw new Error(
        'No AeroEye device selected. Make sure it is powered on and advertising.',
      )
    }
    throw err
  }
}

export function encodeFrame(payload) {
  const json = new TextEncoder().encode(JSON.stringify(payload))
  const frame = new Uint8Array(4 + json.length)
  new DataView(frame.buffer).setUint32(0, json.length, false)
  frame.set(json, 4)
  return frame
}

async function findCharacteristics(service) {
  const chars = await service.getCharacteristics()
  const writeChar = chars.find(
    (c) => c.properties.write || c.properties.writeWithoutResponse,
  )
  const statusChar =
    chars.find((c) => c.properties.notify || c.properties.indicate) ||
    chars.find((c) => c.properties.read)
  if (!writeChar) {
    throw new Error('AeroEye service has no writable characteristic.')
  }
  return { writeChar, statusChar }
}

async function watchStatus(statusChar, onStatus) {
  if (!statusChar) {
    return { done: Promise.resolve('sent'), arm() {}, stop() {} }
  }

  let settled = false
  let armed = false
  let resolveDone
  let pollTimer = null
  const done = new Promise((resolve) => {
    resolveDone = resolve
  })

  const finish = (result) => {
    if (settled) return
    settled = true
    clearTimeout(timeoutTimer)
    if (pollTimer) clearInterval(pollTimer)
    statusChar.removeEventListener('characteristicvaluechanged', onValue)
    try {
      const p = statusChar.stopNotifications?.()
      if (p && typeof p.catch === 'function') p.catch(() => {})
    } catch {
      /* ignore */
    }
    resolveDone(result)
  }

  const handleText = (raw) => {
    if (!armed) return
    const text = (raw || '').trim()
    if (!text || text === 'received' || text === 'idle') return
    if (text === 'ok') {
      finish('ok')
    } else if (text.startsWith('error')) {
      finish(text)
    } else if (text === 'wifi:connecting') {
      onStatus('Device is joining Wi-Fi...')
    } else {
      onStatus(`Device: ${text}`)
    }
  }

  const onValue = () => {
    handleText(new TextDecoder().decode(statusChar.value))
  }

  const timeoutTimer = setTimeout(() => finish('timeout'), CONFIRM_TIMEOUT_MS)

  statusChar.addEventListener('characteristicvaluechanged', onValue)
  try {
    await withTimeout(
      statusChar.startNotifications(),
      NOTIFY_TIMEOUT_MS,
      'startNotifications timed out',
    )
    const value = await withTimeout(
      statusChar.readValue(),
      NOTIFY_TIMEOUT_MS,
      'readValue timed out',
    )
    handleText(new TextDecoder().decode(value))
  } catch {
    if (statusChar.properties.read) {
      pollTimer = setInterval(async () => {
        try {
          const value = await withTimeout(
            statusChar.readValue(),
            NOTIFY_TIMEOUT_MS,
            'readValue timed out',
          )
          handleText(new TextDecoder().decode(value))
        } catch {
          /* ignore transient read failures */
        }
      }, 1000)
    }
  }

  return {
    done,
    arm: () => {
      armed = true
    },
    stop: () => finish('cancelled'),
  }
}

async function refreshDevice(device) {
  if (!navigator.bluetooth?.getDevices) return device
  try {
    const devices = await withTimeout(
      navigator.bluetooth.getDevices(),
      3000,
      'getDevices timed out',
    )
    return devices.find((d) => d.id === device.id) || device
  } catch {
    return device
  }
}

async function provisionOnce(device, payload, onStatus) {
  let watcher = null
  try {
    onStatus('Connecting to GATT server...')
    const server = await withTimeout(
      device.gatt.connect(),
      CONNECT_TIMEOUT_MS,
      'GATT connect timed out',
    )
    const service = await withTimeout(
      server.getPrimaryService(SERVICE_UUID),
      GATT_OP_TIMEOUT_MS,
      'Service discovery timed out',
    )
    const { writeChar, statusChar } = await withTimeout(
      findCharacteristics(service),
      GATT_OP_TIMEOUT_MS,
      'Characteristic discovery timed out',
    )

    // Drop any half-received frame left by a previous attempt.
    await withTimeout(
      writeChar.writeValueWithResponse(RESET_FRAME),
      GATT_OP_TIMEOUT_MS,
      'Reset write timed out',
    )

    watcher = await watchStatus(statusChar, onStatus)

    const frame = encodeFrame(payload)
    const totalChunks = Math.ceil(frame.length / CHUNK_SIZE)
    for (let i = 0; i < totalChunks; i++) {
      const start = i * CHUNK_SIZE
      onStatus(`Sending data (${i + 1}/${totalChunks})...`)
      await withTimeout(
        writeChar.writeValueWithResponse(frame.slice(start, start + CHUNK_SIZE)),
        GATT_OP_TIMEOUT_MS,
        'Write timed out',
      )
    }

    onStatus('Waiting for the device to join Wi-Fi...')
    watcher.arm()
    const result = await watcher.done

    if (result === 'ok') {
      try {
        if (device.id) localStorage.setItem(LAST_DEVICE_KEY, device.id)
      } catch {
        /* localStorage may be unavailable */
      }
      onStatus('Provisioned! The drone is saving the config and joining Wi-Fi.')
    } else if (result === 'timeout') {
      throw new Error(
        'Data sent, but the device did not confirm in time. Check the Wi-Fi password and that the drone is in range.',
      )
    } else if (result === 'sent') {
      onStatus(
        'Data sent. This device does not report provisioning status, so verify it manually.',
      )
    } else {
      const code = result.replace(/^error:/, '')
      const detail = {
        persist: 'the device could not write the .env file (check folder permissions)',
        token: 'the stored refresh credential is invalid or expired',
        wifi: 'could not connect to the Wi-Fi network (check SSID/password)',
        'frame-too-large': 'the payload was too large',
        'bad-frame': 'the device received a malformed frame',
      }[code]
      throw new Error('Provisioning failed: ' + (detail || code))
    }
  } finally {
    watcher?.stop()
    try {
      device.gatt.disconnect()
    } catch {
      /* ignore: already disconnected */
    }
  }
}

/**
 * Send Wi-Fi + API credentials to the drone over Bluetooth.
 * @param {object} options
 * @param {BluetoothDevice} options.device previously chosen via requestAeroEyeDevice()
 * @param {string} options.apiUrl base API URL (no trailing slash)
 * @param {string} options.wifiSsid
 * @param {string} options.wifiPassword
 * @param {string} options.refreshToken drone refresh token from the create response
 * @param {(status: string) => void} [options.onStatus]
 */
export async function provisionDrone({
  device,
  apiUrl,
  wifiSsid,
  wifiPassword,
  refreshToken,
  onStatus = () => {},
}) {
  if (!device) throw new Error('No Bluetooth device selected.')
  if (!apiUrl || !wifiSsid || !refreshToken) {
    throw new Error('API URL, Wi-Fi SSID and Refresh Token are required.')
  }

  const payload = {
    u: apiUrl.trim(),
    w: wifiSsid.trim(),
    c: wifiPassword ?? '',
    r: refreshToken.trim(),
  }

  let lastErr = null
  let current = device
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      await provisionOnce(current, payload, onStatus)
      return
    } catch (err) {
      lastErr = err
      if (attempt >= MAX_ATTEMPTS) break
      onStatus(
        `GATT error (attempt ${attempt}/${MAX_ATTEMPTS}): ${err.message || err}. Retrying...`,
      )
      try {
        current.gatt.disconnect()
      } catch {
        /* ignore */
      }
      await sleep(RETRY_DELAY_MS * attempt)
      current = await refreshDevice(device)
    }
  }
  throw new Error(`Failed after ${MAX_ATTEMPTS} attempts: ${lastErr?.message || lastErr}`)
}
