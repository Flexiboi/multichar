local config = require 'config.server'
local clientConfig = require 'config.client'
local NameGenerationCounts = {}
local NatMap = {
    ["american"] = "us", ["british"] = "gb", ["canadian"] = "ca",
    ["chinese"] = "ch", ["dutch"] = "nl", ["french"] = "fr",
    ["german"] = "de", ["indian"] = "in", ["irish"] = "ie",
    ["italian"] = "it", ["japanese"] = "jp", ["korean"] = "kr",
    ["mexican"] = "mx", ["russian"] = "ru", ["spanish"] = "es"
}

local function split(str, sep)
    if sep == nil then
        sep = "%s"
    end
    local t = {}
    for part in str:gmatch("([^" .. sep .. "]+)") do table.insert(t, part) end
    return table.concat(t, " ", 1, 2), table.concat(t, " ", 3)
end

local starterItems = { -- Character starting items
  { name = 'phone', amount = 1 },
  { 
    name = 'id_card', 
    amount = 1, 
    metadata = function(source)
      if GetResourceState('qbx_idcard') ~= 'started' then
        error('qbx_idcard resource not found. Required to give an id_card as a starting item')
      end
      return exports.qbx_idcard:GetMetaLicense(source, {'id_card'})
    end
  },
  { 
    name = 'driver_license', 
    amount = 1, 
    metadata = function(source)
      if GetResourceState('qbx_idcard') ~= 'started' then
        error('qbx_idcard resource not found. Required to give an id_card as a starting item')
      end
      return exports.qbx_idcard:GetMetaLicense(source, {'driver_license'})
    end
  },
}

local function fetchPlayerSkin(citizenId)
  return MySQL.single.await('SELECT * FROM playerskins WHERE citizenid = ? AND active = 1', {citizenId})
end

local function fetchAllPlayerEntities(license2, license)
  local chars = {}
  local result = MySQL.query.await('SELECT * FROM players WHERE license = ? OR license = ?', {license, license2})

  for i = 1, #result do
    local charinfo = json.decode(result[i].charinfo)
    chars[i] = {
      citizenid = '',
      name = '',
      cid = 0,
      metadata = {}
    }
    chars[i].citizenid = result[i].citizenid
    chars[i].name = charinfo.firstname .. ' ' .. charinfo.lastname
    chars[i].cid = charinfo.cid
    chars[i].metadata = {
      { key = "job", value = json.decode(result[i].job).label .. ' (' .. json.decode(result[i].job).grade.name .. ')' },
      { key = "nationality", value = charinfo.nationality },
      { key = "bank", value = lib.math.groupdigits(json.decode(result[i].money).bank) },
      { key = "cash", value = lib.math.groupdigits(json.decode(result[i].money).cash) },
      { key = "birthdate", value = charinfo.birthdate },
      { key = "gender", value = charinfo.gender == 0 and 'Male' or 'Female' },
    }
  end

  return chars
end

---@param source Source
local function giveStarterItems(source)
  	if GetResourceState('ox_inventory') == 'missing' then return end
	while not exports.ox_inventory:GetInventory(source) do
		Wait(100)
	end
	for i = 1, #starterItems do
		local item = starterItems[i]
		if item.metadata and type(item.metadata) == 'function' then
			exports.ox_inventory:AddItem(source, item.name, item.amount, item.metadata(source))
		else
			exports.ox_inventory:AddItem(source, item.name, item.amount, item.metadata)
		end
	end
end

local function getAllowedAmountOfCharacters(license2, license)
    return config.playersNumberOfCharacters[license2] or license and config.playersNumberOfCharacters[license] or config.defaultNumberOfCharacters
end

lib.callback.register('flex_multichar:server:getCharacters', function(source)
  local license2, license = GetPlayerIdentifierByType(source, 'license2'), GetPlayerIdentifierByType(source, 'license')
  local chars = fetchAllPlayerEntities(license2, license)
  local allowedAmount = getAllowedAmountOfCharacters(license2, license)
  
  local sortedChars = {}
  
  for i = 1, allowedAmount do
    sortedChars[i] = nil
  end

  for i = 1, #chars do
    local char = chars[i]
    sortedChars[i] = char
  end

  return sortedChars, allowedAmount
end)

lib.callback.register('flex_multichar:server:getPreviewPedData', function(_, citizenId)
  local ped = fetchPlayerSkin(citizenId)
  if not ped then return end

  return ped.skin, ped.model and joaat(ped.model)
end)

lib.callback.register('flex_multichar:server:loadCharacter', function(source, citizenId)
  local success = exports.qbx_core:Login(source, citizenId)
  if not success then return end

  exports.qbx_core:SetPlayerBucket(source, 0)
  lib.print.info(('%s (Citizen ID: %s) has successfully loaded!'):format(GetPlayerName(source), citizenId))
end)

---@param data unknown
---@return table? newData
lib.callback.register('flex_multichar:server:createCharacter', function(source, data)
    local parts = {}

    for word in tostring(data.name):gmatch("%S+") do
        parts[#parts + 1] = word
    end

    local firstname = parts[1] or "Anoniemoes"
    local lastname

    if #parts > 1 then
        lastname = table.concat(parts, " ", 2)
    else
        lastname = "Anoniemoes"
    end

    local newData = {
        charinfo = {
            firstname = firstname,
            lastname = lastname,
            nationality = data.nationality,
            gender = data.gender,
            birthdate = data.birthdate,
            cid = data.cid
        }
    }

    local success = exports.qbx_core:Login(source, nil, newData)
    if not success then return end

    giveStarterItems(source)
    TriggerClientEvent('QBCore:Client:OnPlayerLoaded', source)
    exports.qbx_core:SetPlayerBucket(source, 0)

    lib.print.info(('%s has created a character'):format(GetPlayerName(source)))
    return newData
end)

lib.callback.register('flex_multichar:server:generateName', function(source, data)
    local maxGenerations = (clientConfig and clientConfig.maxNameGenerations) or 5

    if NameGenerationCounts[source] == nil then
        NameGenerationCounts[source] = 0
    end

    if NameGenerationCounts[source] >= maxGenerations then
        return "Anoniemoes Anoniemoes", 0
    end

    NameGenerationCounts[source] = NameGenerationCounts[source] + 1

    local license2, license = GetPlayerIdentifierByType(source, 'license2'), GetPlayerIdentifierByType(source, 'license')
    local chars = fetchAllPlayerEntities(license2, license)
    local existingNames = {}
    for i = 1, #chars do
        if chars[i] then
            existingNames[#existingNames + 1] = chars[i].name
        end
    end

    for attempt = 1, 10 do
        local p = promise.new()
        local natCode = NatMap[data.nationality:lower()] or "nl"
        local genderCode = data.gender:lower()
        local url = string.format("https://randomuser.me/api/?nat=%s&gender=%s&inc=name", natCode, genderCode)

        PerformHttpRequest(url, function(statusCode, response)
            if statusCode == 200 then
                local resData = json.decode(response)
                if resData and resData.results and resData.results[1] and resData.results[1].name then
                    local nameData = resData.results[1].name
                    p:resolve(nameData.first .. " " .. nameData.last)
                else p:resolve(nil) end
            else p:resolve(nil) end
        end, "GET")

        local newName = Citizen.Await(p)
        if newName then
            local exists = false
            for _, oldName in pairs(existingNames) do
                if string.lower(oldName) == string.lower(newName) then exists = true; break; end
            end
            if not exists then
                print('[flex_multichar] Generated unique name: ' .. newName)
                return newName, maxGenerations - NameGenerationCounts[source]
            end
        end
        Wait(100)
    end

    print('[flex_multichar] Could not generate a unique name. Returning a default name.')
    return "Anoniemoes Anoniemoes", maxGenerations - NameGenerationCounts[source]
end)

lib.callback.register('flex_multichar:server:setCharBucket', function(source)
  exports.qbx_core:SetPlayerBucket(source, source)
  assert(GetPlayerRoutingBucket(source) == source, 'Multicharacter bucket not set.')
end)

RegisterNetEvent('flex_multichar:server:deleteCharacter', function(citizenId)
  local src = source
  exports.qbx_core:DeleteCharacter(citizenId)
  exports.qbx_core:Notify(src, 'Successfully deleted your character', 'success')
end)
