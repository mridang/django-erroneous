package main

//go:wasmexport add
func add(a uint32, b uint32) uint32 { return a + b }
