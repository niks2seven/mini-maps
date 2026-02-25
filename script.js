let map = L.map('map').setView([28.6139, 77.2090], 13);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

let routeControl;
let travelMode = "driving";

function setMode(event, mode) {
    travelMode = mode;

    document.querySelectorAll(".modes button")
        .forEach(btn => btn.classList.remove("active"));

    event.target.classList.add("active");
}

async function getCoordinates(place) {
    let response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${place}`
    );
    let data = await response.json();
    return data[0];
}

async function showRoute() {

    let source = document.getElementById("source").value;
    let destination = document.getElementById("destination").value;

    if (!source || !destination) {
        alert("Enter both locations");
        return;
    }

    let sourceCoords = await getCoordinates(source);
    let destCoords = await getCoordinates(destination);

    if (!sourceCoords || !destCoords) {
        alert("Location not found");
        return;
    }

    if (routeControl) {
        map.removeControl(routeControl);
    }

    routeControl = L.Routing.control({
        waypoints: [
            L.latLng(sourceCoords.lat, sourceCoords.lon),
            L.latLng(destCoords.lat, destCoords.lon)
        ],
        router: L.Routing.osrmv1({
            profile: travelMode
        }),
        routeWhileDragging: false,
        addWaypoints: false,
        draggableWaypoints: false,
        fitSelectedRoutes: true,
        show: false
    }).addTo(map);

    routeControl.on('routesfound', function(e) {

        let route = e.routes[0];

        let distance = (route.summary.totalDistance / 1000).toFixed(2);
        let time = (route.summary.totalTime / 60).toFixed(0);

        document.getElementById("info").innerHTML =
            "Distance: " + distance + " km<br>" +
            "Estimated Time: " + time + " mins";
    });
}

function useMyLocation() {
    navigator.geolocation.getCurrentPosition(function(position) {
        let lat = position.coords.latitude;
        let lon = position.coords.longitude;
        document.getElementById("source").value = lat + "," + lon;
    });
}