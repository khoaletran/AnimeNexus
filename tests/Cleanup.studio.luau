return function(Cleanup)
	local scope = Cleanup.new()
	local event = Instance.new("BindableEvent")
	local connection = event.Event:Connect(function() end)
	local delayed = task.defer(function()
		error("Disposed thread resumed")
	end)
	local completed = task.spawn(function() end)
	local calls = 0
	local function dispose()
		calls += 1
		assert(scope:destroy() == 0, "Reentrant destroy must be a no-op")
	end

	assert(scope:add(event) == event)
	scope:add(connection)
	scope:add(delayed)
	scope:add(completed)
	scope:add(dispose)
	scope:add(dispose)

	assert(scope:destroy() == 0, "All resources must be disposed")
	assert(scope:destroy() == 0, "Repeated destroy must be a no-op")
	assert(calls == 1, "A duplicate callback must run exactly once")
	assert(not connection.Connected, "Connection must be disconnected")
	assert(coroutine.status(delayed) == "dead", "Deferred thread must be cancelled")
	local canReparent = pcall(function()
		event.Parent = workspace
	end)
	assert(not canReparent, "Instance must be destroyed")
	assert(not pcall(function() scope:add(dispose) end), "Closed scope must reject registration")

	local partial = Cleanup.new()
	local released = false
	partial:add(function()
		released = true
	end)
	partial:add(function()
		error("Synthetic disposer failure")
	end)
	assert(partial:destroy() == 1, "Disposer failure must be counted")
	assert(released, "A failed disposer must not stop cleanup")
	assert(partial:destroy() == 0, "Failed disposers must not run again")
end
