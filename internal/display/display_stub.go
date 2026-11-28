//go:build !linux

package display

// ConfigureBackend is a no-op outside Linux.
func ConfigureBackend() {}
