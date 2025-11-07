#!/usr/bin/env python3
"""
This script modifies a WASM file to add a start section that calls _initialize
"""
import sys
import struct

def read_uleb128(data, offset):
    """Read unsigned LEB128 from data at offset"""
    result = 0
    shift = 0
    while True:
        byte = data[offset]
        offset += 1
        result |= (byte & 0x7f) << shift
        if (byte & 0x80) == 0:
            break
        shift += 7
    return result, offset

def write_uleb128(value):
    """Encode value as unsigned LEB128"""
    result = bytearray()
    while True:
        byte = value & 0x7f
        value >>= 7
        if value != 0:
            byte |= 0x80
        result.append(byte)
        if value == 0:
            break
    return bytes(result)

def find_function_index(data, func_name):
    """Find the function index for a given exported function name"""
    offset = 8  # Skip magic and version

    export_section_found = False
    func_index = None

    while offset < len(data):
        section_id = data[offset]
        offset += 1

        section_size, offset = read_uleb128(data, offset)
        section_end = offset + section_size

        if section_id == 7:  # Export section
            export_section_found = True
            count, offset = read_uleb128(data, offset)

            for _ in range(count):
                # Read name length
                name_len, offset = read_uleb128(data, offset)
                # Read name
                name = data[offset:offset + name_len].decode('utf-8')
                offset += name_len
                # Read export kind
                kind = data[offset]
                offset += 1
                # Read index
                index, offset = read_uleb128(data, offset)

                if name == func_name and kind == 0:  # kind 0 = function
                    func_index = index
                    break

            if func_index is not None:
                break

        offset = section_end

    return func_index

def add_start_section(input_file, output_file, start_func_name='_initialize'):
    """Add a start section to a WASM file"""
    with open(input_file, 'rb') as f:
        data = bytearray(f.read())

    # Find the function index for _initialize
    func_index = find_function_index(data, start_func_name)

    if func_index is None:
        print(f"Error: Could not find exported function '{start_func_name}'")
        return False

    print(f"Found {start_func_name} at function index {func_index}")

    # Create start section (section id = 8)
    start_section = bytearray([8])  # Section ID for start
    func_index_encoded = write_uleb128(func_index)
    section_size = write_uleb128(len(func_index_encoded))
    start_section.extend(section_size)
    start_section.extend(func_index_encoded)

    # Find where to insert the start section
    # Start section (8) must come after Global section (6) and before Element section (9)
    # Section order: 1,2,3,4,5,6,7,8,9,10,11,12
    offset = 8  # Skip magic and version
    insert_offset = None
    last_valid_offset = 8

    while offset < len(data):
        section_id = data[offset]
        section_size, size_offset = read_uleb128(data, offset + 1)
        section_end = size_offset + section_size

        # Start section (8) should come after Export (7) and before Element (9) or Code (10)
        if section_id >= 8:  # Found section >= 8, insert before it
            insert_offset = offset
            break

        last_valid_offset = section_end
        offset = section_end

    if insert_offset is None:
        insert_offset = last_valid_offset

    # Insert the start section
    result = data[:insert_offset] + start_section + data[insert_offset:]

    with open(output_file, 'wb') as f:
        f.write(result)

    print(f"Successfully created {output_file} with start section calling {start_func_name}")
    return True

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Usage: python add_start.py input.wasm [output.wasm]")
        sys.exit(1)

    input_file = sys.argv[1]
    output_file = sys.argv[2] if len(sys.argv) > 2 else input_file.replace('.wasm', '-fixed.wasm')

    if add_start_section(input_file, output_file):
        print(f"\nNow test with: DPRINT_LOG=trace dprint fmt")
    else:
        sys.exit(1)
