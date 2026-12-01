-- Count the original varargs before a TS rest array drops trailing nils.
local function receive(handler)
	return function(player, ...)
		return handler(player, (...), select("#", ...))
	end
end

return { receive = receive }
