//go:build !linux

package display

// Configure is a no-op outside Linux.
func Configure() {}

// ConfigureBackend is a no-op outside Linux.
func ConfigureBackend() {}
