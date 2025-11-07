const fs = require('fs');

// Load the wasm file
const wasmBuffer = fs.readFileSync('./dprint-fixed.wasm');

// Create mock host functions
const imports = {
	dprint: {
		host_write_buffer: (ptr) => {
			console.log('host_write_buffer called with ptr:', ptr);
		},
		host_format: (filePathPtr, filePathLen, rangeStart, rangeEnd, overridePtr, overrideLen, fileBytesPtr, fileBytesLen) => {
			console.log('host_format called');
			return 0;
		},
		host_get_formatted_text: () => {
			console.log('host_get_formatted_text called');
			return 0;
		},
		host_get_error_text: () => {
			console.log('host_get_error_text called');
			return 0;
		},
		host_has_cancelled: () => {
			console.log('host_has_cancelled called');
			return 0;
		}
	}
};

async function test() {
	try {
		console.log('Loading WASM module...');
		const { instance } = await WebAssembly.instantiate(wasmBuffer, imports);

		console.log('\nExported functions:');
		console.log(Object.keys(instance.exports).sort());

		// DON'T call _initialize - simulate what dprint does
		console.log('\n--- Testing WITHOUT _initialize (simulating dprint) ---');

		console.log('\n--- Testing dprint_plugin_version_4 ---');
		try {
			const version = instance.exports.dprint_plugin_version_4();
			console.log('Version:', version);
		} catch (e) {
			console.error('ERROR in dprint_plugin_version_4:', e.message);
		}

		console.log('\n--- Testing get_shared_bytes_ptr ---');
		try {
			const ptr = instance.exports.get_shared_bytes_ptr();
			console.log('Shared bytes ptr:', ptr);
		} catch (e) {
			console.error('ERROR in get_shared_bytes_ptr:', e.message);
		}

		console.log('\n--- Testing get_plugin_info ---');
		try {
			const len = instance.exports.get_plugin_info();
			console.log('Info length:', len);

			if (len > 0 && instance.exports.memory) {
				const ptr = instance.exports.get_shared_bytes_ptr();
				const buffer = new Uint8Array(instance.exports.memory.buffer, ptr, len);
				const info = new TextDecoder().decode(buffer);
				console.log('Plugin info:', info);
			}
		} catch (e) {
			console.error('ERROR in get_plugin_info:', e.message);
			console.error(e.stack);
		}

		console.log('\n--- Testing get_license_text ---');
		try {
			const len = instance.exports.get_license_text();
			console.log('License length:', len);

			if (len > 0 && instance.exports.memory) {
				const ptr = instance.exports.get_shared_bytes_ptr();
				const buffer = new Uint8Array(instance.exports.memory.buffer, ptr, len);
				const license = new TextDecoder().decode(buffer);
				console.log('License:', license);
			}
		} catch (e) {
			console.error('ERROR in get_license_text:', e.message);
		}

		console.log('\n--- Testing register_config ---');
		try {
			instance.exports.register_config(1);
			console.log('register_config succeeded');
		} catch (e) {
			console.error('ERROR in register_config:', e.message);
		}

	} catch (e) {
		console.error('Fatal error:', e.message);
		console.error(e.stack);
	}
}

test();
