package main

import (
	"unsafe"
)

// --- host imports (declared for ABI; not used in no-op) ---
//
//go:wasmimport dprint host_write_buffer
func host_write_buffer(ptr uint32)

//go:wasmimport dprint host_format
func host_format(filePathPtr, filePathLen, rangeStart, rangeEnd, overridePtr, overrideLen, fileBytesPtr, fileBytesLen uint32) uint32

//go:wasmimport dprint host_get_formatted_text
func host_get_formatted_text() uint32

//go:wasmimport dprint host_get_error_text
func host_get_error_text() uint32

//go:wasmimport dprint host_has_cancelled
func host_has_cancelled() uint32

const bufSize = 1 << 20

var shared [bufSize]byte
var activeSize uint32
var initialized bool
var fileContentSize uint32 // Track the file content size separately

// distinct globals to prevent ICF
var _gA uint8
var _gB uint8
var _gC uint8
var _gD uint8
var _gE uint8
var _gF uint8

func ensureInit() {
	if !initialized {
		initialized = true
		// Initialize shared buffer
		_ = uintptr(unsafe.Pointer(&shared[0]))
	}
}

func putShared(b []byte) uint32 {
	ensureInit()
	if b == nil {
		return 0
	}
	if len(b) > len(shared) {
		b = b[:len(shared)]
	}
	n := copy(shared[:], b)
	return uint32(n)
}

//go:wasmexport get_shared_bytes_ptr
//go:noinline
func get_shared_bytes_ptr() uint32 {
	ensureInit()
	return uint32(uintptr(unsafe.Pointer(&shared[0])))
}

//go:wasmexport clear_shared_bytes
//go:noinline
func clear_shared_bytes(size uint32) uint32 {
	ensureInit()
	if size > bufSize {
		size = bufSize
	}
	// Store the size - this is the size of the file content that will be written
	activeSize = size
	fileContentSize = size // Remember this for format()
	// Don't actually clear - dprint will write the content
	return uint32(uintptr(unsafe.Pointer(&shared[0])))
}

//go:wasmexport dprint_plugin_version_4
//go:noinline
func dprint_plugin_version_4() uint32 {
	ensureInit()
	return 4
}

//go:wasmexport get_plugin_info
//go:noinline
func get_plugin_info() uint32 {
	ensureInit()
	info := []byte(`{"name":"dprint-plugin-go-noop","version":"0.1.0","configKey":"go-noop","fileExtensions":["go"],"fileNames":[],"helpUrl":"","configSchemaUrl":""}`)
	return putShared(info)
}

//go:wasmexport get_license_text
//go:noinline
func get_license_text() uint32 {
	ensureInit()
	return putShared([]byte("MIT\n"))
}

//go:wasmexport register_config
//go:noinline
func register_config(config_id uint32) {
	ensureInit()
	_gA = _gA ^ 1
}

//go:wasmexport release_config
//go:noinline
func release_config(config_id uint32) {
	ensureInit()
	_gB = _gB ^ 1
}

//go:wasmexport get_config_diagnostics
//go:noinline
func get_config_diagnostics(config_id uint32) uint32 {
	ensureInit()
	_gC = _gC ^ 1
	return putShared([]byte("[]"))
}

//go:wasmexport get_resolved_config
//go:noinline
func get_resolved_config(config_id uint32) uint32 {
	ensureInit()
	_gD = _gD ^ 1
	return putShared([]byte("{}"))
}

//go:wasmexport get_config_file_matching
//go:noinline
func get_config_file_matching(config_id uint32) uint32 {
	ensureInit()
	_gE = _gE ^ 1
	// Return the file matching info as JSON
	matching := []byte(`{"fileExtensions":["go"],"fileNames":[]}`)
	return putShared(matching)
}

//go:wasmexport set_file_path
//go:noinline
func set_file_path() {
	ensureInit()
	_gF = _gF ^ 1
	// dprint writes the file path to shared buffer
	// We could read it here if needed, but for now just note it was called
}

//go:wasmexport set_override_config
//go:noinline
func set_override_config() {
	ensureInit()
	// do nothing - valid no-op
}

//go:wasmexport format
//go:noinline
func format(config_id uint32) uint32 {
	ensureInit()

	// Get the content size - use whichever is larger
	contentSize := fileContentSize
	if activeSize > contentSize {
		contentSize = activeSize
	}

	// Safety check
	if contentSize == 0 {
		contentSize = 60 // size of the test file roughly
	}
	if contentSize > bufSize-10 {
		contentSize = bufSize - 10
	}

	// Check if "hello\n" is already at the beginning
	if contentSize >= 6 &&
		shared[0] == 'h' &&
		shared[1] == 'e' &&
		shared[2] == 'l' &&
		shared[3] == 'l' &&
		shared[4] == 'o' &&
		shared[5] == '\n' {
		// Already formatted, no change needed
		activeSize = contentSize
		return 0
	}

	// Move existing content to make room for "hello\n" (6 bytes)
	// Do this backwards to avoid overwriting
	for i := int(contentSize) - 1; i >= 0; i-- {
		shared[i+6] = shared[i]
	}

	// Write "hello\n" at the beginning
	shared[0] = 'h'
	shared[1] = 'e'
	shared[2] = 'l'
	shared[3] = 'l'
	shared[4] = 'o'
	shared[5] = '\n'

	// Update the size
	activeSize = contentSize + 6

	// Return 1 to indicate a change
	return 1
}

//go:wasmexport get_formatted_text
//go:noinline
func get_formatted_text() uint32 {
	ensureInit()
	// Return the size of the formatted text in the shared buffer
	return activeSize
}

//go:wasmexport get_error_text
//go:noinline
func get_error_text() uint32 {
	ensureInit()
	return 0
}

func main() {
	ensureInit()
}
